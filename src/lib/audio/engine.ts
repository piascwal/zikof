import { midiToFreq } from '../music/notes'
import { DRUM_SYNTHS, type Drum } from './drums'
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
  source: AudioScheduledSourceNode
}

let rig: Rig | null = null
let tone: Tone = 'clean'
let timbre: Timbre = 'steel'
const buffers = new Map<string, AudioBuffer>()
const voices = new Set<Voice>()
/** Dernière note lancée sur chaque corde : une corde ne sonne qu'une note à la fois. */
const ringing = new Map<number, Voice>()
/** Alterne deux prises de chaque note, pour ne pas entendre un échantillon répété. */
let take = 0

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
  // Le compresseur du navigateur remonte le niveau de lui-même : on garde de la marge pour ne pas saturer.
  const master = ac.createGain()
  master.gain.value = 0.72
  limiter.connect(master).connect(ac.destination)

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

function cachedBuffer(ac: AudioContext, key: string, render: () => Float32Array<ArrayBuffer>): AudioBuffer {
  let buf = buffers.get(key)
  if (!buf) {
    const data = render()
    buf = ac.createBuffer(1, data.length, ac.sampleRate)
    buf.copyToChannel(data, 0)
    buffers.set(key, buf)
  }
  return buf
}

function startVoice(ac: AudioContext, buffer: AudioBuffer, level: number, start: number, destination: AudioNode): Voice {
  const source = ac.createBufferSource()
  source.buffer = buffer
  const gain = ac.createGain()
  gain.gain.setValueAtTime(level, start)
  source.connect(gain).connect(destination)
  source.start(start)
  const voice = { gain, source }
  voices.add(voice)
  source.onended = () => {
    voices.delete(voice)
    gain.disconnect()
  }
  return voice
}

/**
 * Joue une corde pincée ; la note est étouffée en douceur après `duration`
 * secondes. Avec `string`, elle coupe la note précédente de la même corde.
 */
export function pluckNote(midi: number, when: number, duration = 2, velocity = 0.7, string?: number): void {
  const { ac, strings } = getRig()
  const start = Math.max(when, ac.currentTime)
  take = 1 - take
  const buffer = cachedBuffer(ac, `${timbre}-${midi}-${take}`, () => renderPluck(midiToFreq(midi), ac.sampleRate, timbre, take))
  const voice = startVoice(ac, buffer, velocity * 0.5, start, strings)
  voice.gain.gain.setTargetAtTime(0, start + duration, 0.06)
  voice.source.stop(start + duration + 0.5)
  if (string === undefined) return
  const previous = ringing.get(string)
  if (previous && voices.has(previous)) {
    previous.gain.gain.cancelScheduledValues(start)
    previous.gain.gain.setTargetAtTime(0, start, 0.006)
    previous.source.stop(start + 0.08)
  }
  ringing.set(string, voice)
}

/** Note de basse électrique, tenue `duration` secondes. Une seule à la fois. */
export function playBass(midi: number, when: number, duration: number): void {
  const { ac, out } = getRig()
  const start = Math.max(when, ac.currentTime)
  const buffer = cachedBuffer(ac, `bass-${midi}`, () => renderPluck(midiToFreq(midi), ac.sampleRate, 'bass'))
  const voice = startVoice(ac, buffer, 0.62, start, out)
  voice.gain.gain.setTargetAtTime(0, start + duration, 0.025)
  voice.source.stop(start + duration + 0.2)
}

/** Frappe de batterie ; `level` de 0 à 1. */
export function playDrum(drum: Drum, when: number, level = 1): void {
  const { ac, out } = getRig()
  const buffer = cachedBuffer(ac, drum, () => DRUM_SYNTHS[drum](ac.sampleRate))
  startVoice(ac, buffer, level * 0.6, Math.max(when, ac.currentTime), out)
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

/** Écart aléatoire autour de 1 : aucune main ne frappe deux fois pareil. */
const human = (amount: number) => 1 + (Math.random() - 0.5) * 2 * amount

/**
 * Joue un coup de médiator. `strings` donne la note de chaque corde, null si
 * elle est muette. L'aller balaie tout l'accord ; le retour n'accroche que les
 * cordes aiguës, plus légèrement.
 */
export function strum(strings: (number | null)[], when: number, down: boolean, accent = true): void {
  const played = strings.flatMap((midi, string) => (midi === null ? [] : [{ midi, string }]))
  const stroke = down ? played : played.slice(-4).reverse()
  const level = ((down ? 1.25 : 0.85) * (accent ? 1 : 0.78)) / Math.sqrt(Math.max(played.length, 2))
  const gap = (down ? 0.011 : 0.008) * human(0.25)
  const start = when + Math.random() * 0.006
  stroke.forEach(({ midi, string }, i) => pluckNote(midi, start + i * gap, 1.6, level * human(0.12), string))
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
  const voice = { gain, source: osc }
  voices.add(voice)
  osc.onended = () => voices.delete(voice)
}
