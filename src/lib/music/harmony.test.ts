import { describe, expect, it } from 'vitest'
import { GUITAR } from '../instruments/guitar'
import { INSTRUMENT_LIST } from '../instruments'
import { fretMidi, pc } from './notes'
import { RHYTHM_PATTERNS } from './rhythms'
import { SCALE_MODES, degreeLabel, getPositionNotes, getScalePositions, scaleToneNames } from './scales'
import { majorKeyChordNames } from './theory'
import { TRIAD_QUALITIES, findTriadVoicing, getStringSets, triadToneNames } from './triads'

const ROOTS = Array.from({ length: 12 }, (_, i) => i)

describe('triads', () => {
  const all = INSTRUMENT_LIST.flatMap((instrument) =>
    TRIAD_QUALITIES.flatMap((quality) =>
      ROOTS.flatMap((root) =>
        getStringSets(instrument.numStrings).flatMap((set) =>
          ([0, 1, 2] as const).map((inversion) => ({ instrument, quality, root, set, inversion })),
        ),
      ),
    ),
  )

  it('are close, reachable, and have the right note in the bass', () => {
    const wrong = all.filter(({ instrument, quality, root, set, inversion }) => {
      const voicing = findTriadVoicing(instrument, root, quality, set, inversion)
      if (!voicing) return true
      const fretted = voicing.frets.filter((f): f is number => f !== 'x' && f > 0)
      const midis = voicing.frets.flatMap((f, i) => (f === 'x' ? [] : [fretMidi(instrument.tuning, i, f)]))
      const lowest = Math.min(...midis)
      return (
        Math.max(...fretted) - Math.min(...fretted) > 4 ||
        Math.max(...midis) - lowest >= 12 ||
        new Set(midis.map(pc)).size !== 3 ||
        pc(lowest) !== pc(root + quality.intervals[inversion])
      )
    })
    expect(wrong.map((w) => `${w.instrument.id} ${w.root} ${w.quality.id} ${w.set} ${w.inversion}`)).toEqual([])
  })

  it('matches known shapes', () => {
    const frets = (root: number, set: [number, number, number], inversion: 0 | 1 | 2) =>
      findTriadVoicing(GUITAR, root, TRIAD_QUALITIES[0], set, inversion)!.frets.join('.')
    expect(frets(2, [2, 3, 4], 0)).toBe('x.x.12.11.10.x')
    expect(frets(0, [3, 4, 5], 0)).toBe('x.x.x.5.5.3')
    expect(frets(0, [3, 4, 5], 1)).toBe('x.x.x.9.8.8')
    expect(frets(0, [3, 4, 5], 2)).toBe('x.x.x.0.1.0')
  })

  it('are spelled from their root', () => {
    expect(triadToneNames(0, TRIAD_QUALITIES[1])).toEqual(['C', 'Eb', 'G'])
  })
})

describe('scales', () => {
  it.each([
    [5, 'ionian', 'F G A Bb C D E'], [10, 'ionian', 'Bb C D Eb F G A'], [5, 'lydian', 'F G A B C D E'],
    [0, 'aeolian', 'C D Eb F G Ab Bb'], [1, 'aeolian', 'C# D# E F# G# A B'], [9, 'minpenta', 'A C D E G'],
    [9, 'harmonicminor', 'A B C D E F G#'], [4, 'blues', 'E G A Bb B D'],
  ])('root %i %s', (root, mode, expected) => {
    expect(scaleToneNames(root, mode).join(' ')).toBe(expected)
  })

  it('uses each letter exactly once in seven-note scales', () => {
    for (const mode of SCALE_MODES.filter((m) => m.intervals.length === 7)) {
      for (const root of ROOTS) {
        expect(new Set(scaleToneNames(root, mode.id).map((n) => n[0])).size, `${root} ${mode.id}`).toBe(7)
      }
    }
  })

  it('labels degrees without ambiguity', () => {
    expect([0, 2, 4, 5, 7, 9, 11].map((s) => degreeLabel(0, s))).toEqual(['1', '2', '3', '4', '5', '6', '7'])
    expect(degreeLabel(0, 6, 'lydian')).toBe('#4')
    expect(degreeLabel(0, 6, 'blues')).toBe('b5')
  })

  it('finds the five A minor pentatonic boxes', () => {
    const boxes = getScalePositions(9, GUITAR, 'minpenta').map((p) => `${p.startFret}-${p.endFret}`)
    expect(boxes).toEqual(['0-3', '2-5', '5-8', '7-10', '9-13'])
  })

  it('puts two notes per string in every pentatonic box', () => {
    for (const mode of ['minpenta', 'majpenta']) {
      for (const root of ROOTS) {
        for (const position of getScalePositions(root, GUITAR, mode)) {
          const perString = GUITAR.tuning.map(
            (_, s) => getPositionNotes(GUITAR, root, mode, position).filter((n) => n.stringIndex === s).length,
          )
          expect(perString, `${root} ${mode} ${position.startFret}`).toEqual([2, 2, 2, 2, 2, 2])
        }
      }
    }
  })

  it('gives complete positions, with no pitch skipped or repeated', () => {
    for (const instrument of INSTRUMENT_LIST) {
      const lowest = instrument.id === 'ukulele' ? 1 : 0 // skip the re-entrant string
      for (const mode of SCALE_MODES) {
        for (const root of ROOTS) {
          const positions = getScalePositions(root, instrument, mode.id)
          expect(positions).toHaveLength(5)
          for (const position of positions) {
            const midis = getPositionNotes(instrument, root, mode.id, position)
              .filter((n) => n.stringIndex >= lowest)
              .map((n) => fretMidi(instrument.tuning, n.stringIndex, n.fret))
            const expected: number[] = []
            for (let m = midis[0]; m <= midis[midis.length - 1]; m++) {
              if (mode.intervals.includes(pc(m - root))) expected.push(m)
            }
            expect(midis, `${instrument.id} ${root} ${mode.id} ${position.startFret}`).toEqual(expected)
          }
        }
      }
    }
  })
})

describe('keys and rhythms', () => {
  it('spells the chords of a key in that key', () => {
    expect(majorKeyChordNames(5)).toEqual(['F', 'Gm', 'Am', 'Bb', 'C', 'Dm', 'Edim'])
  })

  it('strums down on the beat and up between beats, over whole bars', () => {
    for (const { id, steps, timeSignature } of RHYTHM_PATTERNS) {
      expect(steps.length, id).toBe(Number(timeSignature.split('/')[0]) * 2)
      // Steady down-up patterns alternate; all-down rock eighths are the exception.
      if (steps.every((s) => s === 'D')) continue
      steps.forEach((s, i) => expect(s === '-' || s === (i % 2 ? 'U' : 'D'), `${id} ${i}`).toBe(true))
    }
  })
})
