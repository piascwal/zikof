import { describe, expect, it } from 'vitest'
import { GUITAR } from '../instruments/guitar'
import { UKULELE } from '../instruments/ukulele'
import { midiToFreq } from '../music/notes'
import { readString } from './stringTuning'

describe('readString', () => {
  it('reads every open string of both instruments as in tune', () => {
    for (const { tuning } of [GUITAR, UKULELE]) {
      tuning.forEach((m, i) => {
        const r = readString(midiToFreq(m), tuning)
        expect(r.stringIndex).toBe(i)
        expect(Math.abs(r.cents)).toBeLessThan(0.01)
      })
    }
  })

  it('never calls a wrong note in tune: a low E dropped to D is 200 cents flat', () => {
    const r = readString(midiToFreq(38), GUITAR.tuning)
    expect(r.stringIndex).toBe(0)
    expect(r.cents).toBeCloseTo(-200)
  })

  it('keeps aiming at a locked string, however slack', () => {
    const r = readString(midiToFreq(46), GUITAR.tuning, 2)
    expect(r.stringIndex).toBe(2)
    expect(r.cents).toBeCloseTo(-400)
  })
})
