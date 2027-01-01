import { midiToFreq } from '../music/notes'
import { renderPluck, type Timbre } from './pluck'

export type Tone = 'clean' | 'crunch'

interface Rig {
  ac: AudioContext
  /** Entrée des cordes. */
  strings: GainNode
  clean: GainNode
  crunch: GainNode
  /** Sortie commune, avant le limiteur. */
  out: GainNode
}

interface Voice {
  gain: GainNode
  source: AudioBufferSourceNode
}

let rig: Rig | null = null
let tone: Tone = 'clean'
let timbre: Timbre = 'steel'
const buffers = new Map<string, AudioBuffer>()
const voices = new Set<Voice>()

function roomImpulse(ac: AudioContext): AudioBuffer {
  const n = Math.floor(ac.sampleRate * 0.9)
  const buf = ac.createBuffer(2, n, ac.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2)
  }
  return buf
}

function filter(ac: AudioContext, type: BiquadFilterType, freq: number, q = 0.7, gain = 0): BiquadFilterNode {
  const f = ac.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  f.gain.value = gain
  return f
}

/** Cordes → (caisse claire | ampli saturé) → pièce → limiteur → sortie. */
function buildRig(): Rig {
  const ac = new AudioContext({ latencyHint: 'interactive' })
  const strings = ac.createGain()
  const clean = ac.createGain()
  const crunch = ac.createGain()
  const out = ac.createGain()

  strings.connect(clean)
  clean.connect(filter(ac, 'highpass', 70)).connect(filter(ac, 'peaking', 210, 0.9, 3)).connect(out)

  const shaper = ac.createWaveShaper()
  const curve = new Float32Array(2048)
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1
    curve[i] = Math.tanh(x * 5 + 0.35) - Math.tanh(0.35)
  }
  shaper.curve = curve
  shaper.oversample = '4x'
  const cabLevel = ac.createGain()
  cabLevel.gain.value = 0.34
  strings.connect(crunch)
  crunch
    .connect(filter(ac, 'highpass', 110))
    .connect(shaper)
    .connect(filter(ac, 'lowpass', 3600, 0.8))
    .connect(filter(ac, 'peaking', 850, 0.8, 4))
    .connect(cabLevel)
    .connect(out)

  const limiter = ac.createDynamicsCompressor()
  limiter.threshold.value = -12
  limiter.ratio.value = 8
  limiter.attack.value = 0.003
  limiter.release.value = 0.18
  const room = ac.createConvolver()
  room.buffer = roomImpulse(ac)
  const wet = ac.createGain()
  wet.gain.value = 0.16
  out.connect(limiter)
  out.connect(room).connect(wet).connect(limiter)
  limiter.connect(ac.destination)

  return { ac, strings, clean, crunch, out }
}

function applyTone(): void {
  if (!rig) return
  const now = rig.ac.currentTime
  rig.clean.gain.setTargetAtTime(tone === 'clean' ? 1 : 0, now, 0.01)
  rig.crunch.gain.setTargetAtTime(tone === 'crunch' ? 1 : 0, now, 0.01)
}

function getRig(): Rig {
  if (!rig) {
    rig = buildRig()
    rig.clean.gain.value = tone === 'clean' ? 1 : 0
    rig.crunch.gain.value = tone === 'crunch' ? 1 : 0
  }
  if (rig.ac.state !== 'running') void rig.ac.resume()
  return rig
}

export function getAudioContext(): AudioContext {
  return getRig().ac
}

export function setTone(next: Tone): void {
  tone = next
  applyTone()
}

export function setTimbre(next: Timbre): void {
  timbre = next
}

function pluckBuffer(ac: AudioContext, midi: number): AudioBuffer {
  const key = `${timbre}-${midi}`
  let buf = buffers.get(key)
  if (!buf) {
    const data = renderPluck(midiToFreq(midi), ac.sampleRate, timbre)
    buf = ac.createBuffer(1, data.length, ac.sampleRate)
    buf.copyToChannel(data, 0)
    buffers.set(key, buf)
  }
  return buf
}

/** Joue une corde pincée ; la note est étouffée en douceur après `duration` secondes. */
export function pluckNote(midi: number, when: number, duration = 2, velocity = 0.7): void {
  const { ac, strings } = getRig()
  const start = Math.max(when, ac.currentTime)
  const source = ac.createBufferSource()
  source.buffer = pluckBuffer(ac, midi)
  const gain = ac.createGain()
  gain.gain.setValueAtTime(velocity * 0.5, start)
  gain.gain.setTargetAtTime(0, start + duration, 0.06)
  source.connect(gain).connect(strings)
  source.start(start)
  source.stop(start + duration + 0.5)
  const voice = { gain, source }
  voices.add(voice)
  source.onended = () => {
    voices.delete(voice)
    gain.disconnect()
  }
}

/** Étouffe tout ce qui sonne ou est programmé, comme la paume posée sur les cordes. */
export function stopAllNotes(): void {
  if (!rig) return
  const now = rig.ac.currentTime
  for (const { gain, source } of voices) {
    gain.gain.cancelScheduledValues(now)
    gain.gain.setTargetAtTime(0, now, 0.025)
    source.stop(now + 0.2)
  }
}

/** Joue un accord gratté (`gap` court) ou arpégé (`gap` long), en étouffant le précédent. */
export function playChordMidis(midis: number[], gap = 0.03, velocity = 1.3): void {
  stopAllNotes()
  const start = getAudioContext().currentTime + 0.02
  const level = velocity / Math.sqrt(Math.max(midis.length, 2))
  midis.forEach((m, i) => pluckNote(m, start + i * gap, 2.6, level))
}

/** Joue un coup de médiator dans un rythme : aller du grave vers l'aigu, retour plus léger. */
export function strum(midis: number[], when: number, down: boolean): void {
  const ordered = down ? midis : [...midis].reverse()
  const level = (down ? 1.3 : 0.9) / Math.sqrt(Math.max(midis.length, 2))
  ordered.forEach((m, i) => pluckNote(m, when + i * 0.012, 0.9, level))
}

export type ClickLevel = 'accent' | 'beat' | 'sub'

const CLICKS: Record<ClickLevel, { freq: number; gain: number }> = {
  accent: { freq: 1760, gain: 0.7 },
  beat: { freq: 1175, gain: 0.45 },
  sub: { freq: 880, gain: 0.16 },
}

/** Clic façon bloc de bois. */
export function playClick(when: number, level: ClickLevel): void {
  const { ac, out } = getRig()
  const { freq, gain: peak } = CLICKS[level]
  const osc = ac.createOscillator()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(freq * 1.5, when)
  osc.frequency.exponentialRampToValueAtTime(freq, when + 0.008)
  const gain = ac.createGain()
  gain.gain.setValueAtTime(peak, when)
  gain.gain.exponentialRampToValueAtTime(0.0008, when + 0.055)
  osc.connect(gain).connect(out)
  osc.start(when)
  osc.stop(when + 0.07)
}
