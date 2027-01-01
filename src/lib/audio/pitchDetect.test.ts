import { describe, expect, it } from 'vitest'
import { INSTRUMENT_LIST } from '../instruments'
import { midiToFreq } from '../music/notes'
import { autoCorrelate } from './pitchDetect'

/** Plucked-string-like signal: strong overtones, a fundamental weakened by a phone mic, some noise. */
function pluck(freq: number, level: number, sampleRate: number, size = 2048, noise = 0.03) {
  const overtones = [0.35, 1, 0.7, 0.4, 0.25]
  let seed = 1
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1
  return Float32Array.from({ length: size }, (_, i) => {
    const t = i / sampleRate
    const tone = overtones.reduce((sum, a, k) => sum + a * Math.sin(2 * Math.PI * freq * (k + 1) * t + k), 0)
    return level * (tone / 2.7 + noise * random())
  })
}

describe('tuner', () => {
  it.each([0.5, 0.05, 0.015])('reads every open string within 3 cents at level %f', (level) => {
    for (const { tuning } of INSTRUMENT_LIST) {
      for (const midi of tuning) {
        for (const detune of [-30, 0, 30]) {
          for (const sampleRate of [44100, 48000]) {
            const freq = midiToFreq(midi + detune / 100)
            const cents = 1200 * Math.log2(autoCorrelate(pluck(freq, level, sampleRate), sampleRate) / freq)
            expect(Math.abs(cents), `midi ${midi} ${detune} ${sampleRate}`).toBeLessThan(3)
          }
        }
      }
    }
  })

  it('stays quiet on silence and on noise', () => {
    expect(autoCorrelate(new Float32Array(2048), 48000)).toBe(-1)
    expect(autoCorrelate(pluck(0, 0.1, 48000, 2048, 1), 48000)).toBe(-1)
  })
})
