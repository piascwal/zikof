import { describe, expect, it } from 'vitest'
import { GUITAR } from '../instruments/guitar'
import { UKULELE } from '../instruments/ukulele'
import { INSTRUMENT_LIST } from '../instruments'
import { CHORD_QUALITIES, chordLabel, chordToneNames, getVoicings } from './chords'
import { getShapes, type Frets } from './chordShapes'
import { findFingering } from './fingering'
import { fretMidi, pc } from './notes'

const ROOTS = Array.from({ length: 12 }, (_, i) => i)
const text = (frets: Frets) => frets.join(frets.some((f) => f !== 'x' && f > 9) ? '.' : '')
const pitches = (tuning: number[], frets: Frets) =>
  frets.flatMap((f, i) => (f === 'x' ? [] : [fretMidi(tuning, i, f)]))

const allChords = INSTRUMENT_LIST.flatMap((instrument) =>
  CHORD_QUALITIES.flatMap((quality) => ROOTS.map((root) => ({ instrument, quality, root }))),
)

/** Collects every offender so that a failure lists the chords to fix. */
function offenders(check: (c: (typeof allChords)[number] & { frets: Frets; baseFret: number }) => boolean): string[] {
  return allChords.flatMap(({ instrument, quality, root }) =>
    getVoicings(instrument, root, quality.id)
      .filter((v) => !check({ instrument, quality, root, frets: v.frets, baseFret: v.baseFret }))
      .map((v) => `${instrument.id} ${chordLabel(root, quality.id)} ${text(v.frets)}`),
  )
}

describe('every voicing of every chord', () => {
  it('contains only chord tones, and all the essential ones', () => {
    expect(
      offenders(({ instrument, quality, root, frets }) => {
        const played = new Set(pitches(instrument.tuning, frets).map((m) => pc(m - root)))
        const missing = quality.intervals.filter((iv) => !played.has(pc(iv)))
        // Only the perfect 5th may go, or the root of a five-note chord on four strings.
        const allowed = instrument.id === 'ukulele' && quality.intervals.length === 5 ? [7, 0] : [7]
        return (
          [...played].every((p) => quality.intervals.map(pc).includes(p)) &&
          missing.length <= 1 &&
          missing.every((iv) => allowed.includes(iv)) &&
          !(missing.length > 0 && ['maj', 'min', '5', 'sus2', 'sus4', '6', 'm6'].includes(quality.id))
        )
      }),
    ).toEqual([])
  })

  it('has its root in the bass on guitar', () => {
    expect(
      offenders(({ instrument, root, frets }) =>
        instrument.id !== 'guitar' || pc(Math.min(...pitches(instrument.tuning, frets))) === root),
    ).toEqual([])
  })

  it('can be held with four fingers and fits the four frets of a diagram', () => {
    expect(
      offenders(({ frets, baseFret }) =>
        findFingering(frets) !== null && frets.every((f) => f === 'x' || f === 0 || (f >= baseFret && f <= baseFret + 3))),
    ).toEqual([])
  })

  it('has one finger for each fretted string, in order up the neck', () => {
    for (const { instrument, quality, root } of allChords) {
      for (const v of getVoicings(instrument, root, quality.id)) {
        const held = v.frets.flatMap((f, i) => (f !== 'x' && f > 0 ? [{ fret: f, finger: v.fingers![i]! }] : []))
        v.frets.forEach((f, i) => expect(v.fingers![i] === null).toBe(f === 'x' || f === 0))
        for (const a of held) {
          expect(a.finger).toBeGreaterThanOrEqual(1)
          expect(a.finger).toBeLessThanOrEqual(4)
          for (const b of held) if (a.fret < b.fret) expect(a.finger).toBeLessThan(b.finger)
        }
      }
    }
  })

  it('never draws a barre across an open string', () => {
    for (const { instrument, quality, root } of allChords) {
      for (const { frets, barre } of getVoicings(instrument, root, quality.id)) {
        if (barre) expect(frets.slice(barre.from, barre.to + 1)).not.toContain(0)
      }
    }
  })

  it('comes in several distinct positions', () => {
    const scarce = allChords
      // A ukulele power chord only has one or two sensible spots.
      .filter(({ instrument, quality }) => !(instrument.id === 'ukulele' && quality.id === '5'))
      .filter(({ instrument, quality, root }) => getVoicings(instrument, root, quality.id).length < 2)
      .map(({ instrument, quality, root }) => `${instrument.id} ${chordLabel(root, quality.id)}`)
    expect(scarce).toEqual([])
    for (const { instrument, quality, root } of allChords) {
      expect(getVoicings(instrument, root, quality.id).length).toBeGreaterThan(0)
      const ids = getVoicings(instrument, root, quality.id).map((v) => v.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
})

describe('shape library', () => {
  it('spells the right chord in every hand-written shape', () => {
    const wrong = allChords.flatMap(({ instrument, quality, root }) =>
      getShapes(instrument.id, root, quality.id)
        .filter(({ frets }) => {
          const played = pitches(instrument.tuning, frets).map((m) => pc(m - root))
          return !played.every((p) => quality.intervals.map(pc).includes(p))
        })
        .map(({ frets }) => `${instrument.id} ${chordLabel(root, quality.id)} ${text(frets)}`),
    )
    expect(wrong).toEqual([])
  })
})

// The fingering any method book shows first.
const GUITAR_REFERENCE: [root: number, quality: string, frets: string][] = [
  [0, 'maj', 'x32010'], [2, 'maj', 'xx0232'], [4, 'maj', '022100'], [5, 'maj', '133211'],
  [7, 'maj', '320003'], [9, 'maj', 'x02220'], [11, 'maj', 'x24442'], [10, 'maj', 'x13331'],
  [2, 'min', 'xx0231'], [4, 'min', '022000'], [9, 'min', 'x02210'], [11, 'min', 'x24432'],
  [5, 'min', '133111'], [6, 'min', '244222'], [7, 'min', '355333'], [0, 'min', 'x35543'],
  [0, '7', 'x32310'], [2, '7', 'xx0212'], [4, '7', '020100'], [7, '7', '320001'],
  [9, '7', 'x02020'], [11, '7', 'x21202'], [5, '7', '131211'],
  [0, 'maj7', 'x32000'], [2, 'maj7', 'xx0222'], [5, 'maj7', 'xx3210'], [7, 'maj7', '320002'], [9, 'maj7', 'x02120'],
  [2, 'm7', 'xx0211'], [4, 'm7', '020000'], [9, 'm7', 'x02010'], [11, 'm7', 'x20202'],
  [9, 'sus2', 'x02200'], [2, 'sus4', 'xx0233'], [4, 'sus4', '022200'], [0, 'add9', 'x32030'],
  [4, '5', '022xxx'], [9, '5', 'x022xx'], [7, '5', '355xxx'],
]

const UKULELE_REFERENCE: [root: number, quality: string, frets: string][] = [
  [0, 'maj', '0003'], [2, 'maj', '2220'], [4, 'maj', '4442'], [5, 'maj', '2010'], [7, 'maj', '0232'],
  [9, 'maj', '2100'], [10, 'maj', '3211'], [11, 'maj', '4322'], [3, 'maj', '0331'],
  [0, 'min', '0333'], [2, 'min', '2210'], [4, 'min', '0432'], [5, 'min', '1013'], [7, 'min', '0231'],
  [9, 'min', '2000'], [11, 'min', '4222'],
  [0, '7', '0001'], [2, '7', '2223'], [4, '7', '1202'], [5, '7', '2310'], [7, '7', '0212'], [9, '7', '0100'],
  [11, '7', '2322'], [9, 'm7', '0000'], [4, 'm7', '0202'], [0, 'maj7', '0002'],
]

describe('standard fingerings', () => {
  it.each(GUITAR_REFERENCE)('guitar, root %i %s starts with %s', (root, quality, frets) => {
    expect(text(getVoicings(GUITAR, root, quality)[0].frets)).toBe(frets)
  })
  it.each(UKULELE_REFERENCE)('ukulele, root %i %s starts with %s', (root, quality, frets) => {
    expect(text(getVoicings(UKULELE, root, quality)[0].frets)).toBe(frets)
  })
  it('offers the essential barre and jazz shapes', () => {
    const has = (root: number, quality: string, frets: string) =>
      expect(getVoicings(GUITAR, root, quality).map((v) => text(v.frets))).toContain(frets)
    has(0, '9', 'x32333')
    has(4, '7#9', 'x7678x')
    has(0, '7#9', 'x3234x')
    has(11, 'm7b5', 'x2323x')
    has(0, 'maj', 'x35553')
    has(0, 'dim7', 'x3424x')
  })
})

describe('findFingering', () => {
  const parse = (s: string): Frets => [...s].map((c) => (c === 'x' ? 'x' : Number(c)))
  it.each([
    ['133211', '134211'], ['x24432', 'x13421'], ['x13331', 'x12341'], ['x32010', 'x32.1.'],
    ['320003', '21...3'], ['022100', '.231..'], ['x21202', 'x213.4'], ['x32333', 'x21333'],
    ['355xxx', '134xxx'], ['0003', '...3'],
  ])('%s', (frets, fingers) => {
    const parsed = parse(frets)
    const result = findFingering(parsed)!.fingers.map((f, i) => f ?? (parsed[i] === 'x' ? 'x' : '.')).join('')
    expect(result).toBe(fingers)
  })
  it.each(['x43421', 'x15xxx', '214365'])('refuses %s', (frets) => {
    expect(findFingering(parse(frets))).toBeNull()
  })
})

describe('chord spelling', () => {
  it.each([
    [0, 'min', 'C Eb G'], [5, '7', 'F A C Eb'], [7, 'min', 'G Bb D'], [1, 'maj', 'Db F Ab'], [1, 'min', 'C# E G#'],
    [3, 'min', 'Eb Gb Bb'], [6, 'maj', 'F# A# C#'], [8, 'maj', 'Ab C Eb'], [10, 'maj', 'Bb D F'],
    [0, 'dim7', 'C Eb Gb Bbb'], [4, 'aug', 'E G# B#'], [4, '7#9', 'E G# B D F##'], [2, '9', 'D F# A C E'],
  ])('root %i %s', (root, quality, expected) => {
    expect(chordToneNames(root, quality).join(' ')).toBe(expected)
  })
  it('names chords in both systems', () => {
    expect(chordLabel(10, 'm7')).toBe('Bbm7')
    expect(chordLabel(10, 'm7', 'solfege')).toBe('Sibm7')
  })
})
