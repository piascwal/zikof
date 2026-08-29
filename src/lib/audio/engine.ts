import { midiToFreq } from '../music/notes'

let ctx: AudioContext | null = null

export function getAudioContext(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext()
  }
  if (ctx.state === 'suspended') {
    void ctx.resume()
  }
  return ctx
}

/** Plucked-string approximation: two detuned oscillators through a decaying lowpass filter. */
export function pluckNote(midi: number, when: number, duration = 1.4, velocity = 0.85): void {
  const ac = getAudioContext()
  const freq = midiToFreq(midi)

  const gain = ac.createGain()
  const filter = ac.createBiquadFilter()
  filter.type = 'lowpass'
  filter.Q.value = 0.4
  filter.frequency.setValueAtTime(Math.min(freq * 7, 9000), when)
  filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.3, 400), when + duration * 0.85)

  gain.gain.setValueAtTime(0, when)
  gain.gain.linearRampToValueAtTime(velocity, when + 0.006)
  gain.gain.exponentialRampToValueAtTime(0.0008, when + duration)

  const osc1 = ac.createOscillator()
  osc1.type = 'triangle'
  osc1.frequency.value = freq
  const osc2 = ac.createOscillator()
  osc2.type = 'sawtooth'
  osc2.frequency.value = freq
  osc2.detune.value = -6
  const gain2 = ac.createGain()
  gain2.gain.value = 0.35

  osc1.connect(filter)
  osc2.connect(gain2)
  gain2.connect(filter)
  filter.connect(gain)
  gain.connect(ac.destination)

  osc1.start(when)
  osc2.start(when)
  osc1.stop(when + duration + 0.05)
  osc2.stop(when + duration + 0.05)
}

export function playChordMidis(midis: number[], strum = true, strumDelay = 0.028): void {
  const ac = getAudioContext()
  const start = ac.currentTime + 0.02
  midis.forEach((m, i) => {
    pluckNote(m, start + (strum ? i * strumDelay : 0), 1.6, 0.7)
  })
}

export function playClick(when: number, accent: boolean): void {
  const ac = getAudioContext()
  const osc = ac.createOscillator()
  osc.type = 'sine'
  osc.frequency.value = accent ? 1500 : 950

  const gain = ac.createGain()
  gain.gain.setValueAtTime(accent ? 0.55 : 0.32, when)
  gain.gain.exponentialRampToValueAtTime(0.0008, when + 0.06)

  osc.connect(gain)
  gain.connect(ac.destination)
  osc.start(when)
  osc.stop(when + 0.08)
}
