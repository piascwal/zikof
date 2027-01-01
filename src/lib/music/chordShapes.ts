import { pc, type PitchClass } from './notes'

export type FretValue = number | 'x'
export type Frets = FretValue[] // index 0 = topmost string in tab/diagram ... index N-1 = bottom

export interface Barre {
  fret: number
  from: number
  to: number
}

export interface ChordVoicing {
  id: string
  root: PitchClass
  quality: string
  frets: Frets
  baseFret: number
  shapeName: string
  barre?: Barre
  /** Suggested finger per string: 1 = index ... 4 = little finger, null if open or muted. */
  fingers?: (number | null)[]
}

interface ShapeTemplate {
  quality: string
  /** One character per string, as written in chord books: 'x32010'. */
  frets: string
  /** Root of the chord when played exactly as written. */
  root: PitchClass
  family: string
  /** false: only usable as written, because it relies on its open strings. */
  movable: boolean
}

type Row = [quality: string, frets: string, root: PitchClass]

function shapes(family: string, movable: boolean, rows: Row[]): ShapeTemplate[] {
  return rows.map(([quality, frets, root]) => ({ quality, frets, root, family, movable }))
}

const C = 0
const D = 2
const E = 4
const F = 5
const G = 7
const A = 9
const B = 11

const OPEN = 'Position ouverte'

// Every row is checked by chords.test.ts: right notes, root in the bass (guitar),
// at most four fingers over four frets.
const GUITAR_SHAPES: ShapeTemplate[] = [
  ...shapes('Forme Mi', true, [
    ['maj', '022100', E], ['min', '022000', E], ['5', '022xxx', E],
    ['7', '020100', E], ['m7', '020000', E], ['maj7', '021100', E],
    ['6', '3x243x', G], ['m6', '022020', E], ['sus4', '022200', E], ['7sus4', '020200', E],
    ['9', '020102', E], ['m9', '020002', E], ['7#9', '020103', E],
    ['m7b5', '3x332x', G], ['dim', '0120xx', E], ['dim7', '3x232x', G],
  ]),
  ...shapes('Forme La', true, [
    ['maj', 'x02220', A], ['min', 'x02210', A], ['5', 'x022xx', A],
    ['7', 'x02020', A], ['m7', 'x02010', A], ['maj7', 'x02120', A],
    ['6', 'x02222', A], ['sus2', 'x02200', A], ['sus4', 'x02230', A], ['7sus4', 'x02030', A],
    ['m7b5', 'x0101x', A], ['dim', 'x0121x', A], ['dim7', 'x3424x', C], ['aug', 'x0322x', A],
  ]),
  ...shapes('Forme Ré', true, [
    ['maj', 'xx0232', D], ['min', 'xx0231', D], ['5', 'xx023x', D],
    ['7', 'xx0212', D], ['m7', 'xx0211', D], ['maj7', 'xx0222', D],
    ['6', 'xx0202', D], ['m6', 'xx0201', D], ['sus2', 'xx0230', D], ['sus4', 'xx0233', D],
    ['7sus4', 'xx0213', D], ['m7b5', 'xx0111', D], ['dim', 'xx0131', D], ['dim7', 'xx0101', D],
    ['aug', 'xx0332', D], ['maj7', 'xx3210', F], ['add9', 'xx3213', F],
  ]),
  ...shapes('Forme Do', true, [
    ['maj', 'x32010', C], ['maj7', 'x32000', C], ['7', 'x3231x', C], ['aug', 'x3211x', C],
    ['9', 'x32333', C], ['maj9', 'x3243x', C], ['m9', 'x3133x', C], ['7#9', 'x3234x', C],
    ['add9', 'x32033', C], ['m6', 'x31213', C],
  ]),
  ...shapes('Forme Sol', true, [['maj', '320003', G]]),
  ...shapes(OPEN, false, [
    ['7', 'x32310', C], ['sus2', 'x30033', C], ['sus4', 'x33011', C],
    ['aug', 'x32110', C], ['maj9', 'x32430', C], ['add9', 'x32030', C],
    ['add9', 'x54230', D],
    ['6', '022120', E], ['sus2', '024400', E], ['aug', '032110', E], ['add9', '022102', E],
    ['maj9', '021102', E],
    ['maj9', '103010', F],
    ['7', '320001', G], ['maj7', '320002', G], ['6', '320000', G], ['sus2', '300033', G],
    ['sus4', '330013', G], ['9', '300201', G], ['add9', '320203', G], ['7sus4', '330011', G], ['aug', '321003', G],
    ['m6', 'x02212', A], ['9', 'x02423', A], ['m9', 'x02413', A], ['maj9', 'x02424', A],
    ['add9', 'x02420', A],
    ['7', 'x21202', B], ['m7', 'x20202', B],
  ]),
]

// Strings, index 0..3: G, C, E, A. The G string is tuned high, so the lowest note
// is rarely the root: as in every ukulele method, inversions are accepted.
const UKULELE_SHAPES: ShapeTemplate[] = [
  ...shapes('Forme Do', true, [
    ['maj', '0003', C], ['min', '0333', C], ['7', '0001', C], ['maj7', '0002', C],
    ['6', '0000', C], ['sus2', '0233', C], ['sus4', '0013', C], ['5', '0033', C], ['9', '0201', C], ['maj9', '0202', C],
  ]),
  ...shapes('Forme La', true, [
    ['maj', '2100', A], ['min', '2000', A], ['7', '0100', A], ['m7', '0000', A],
    ['maj7', '1100', A], ['sus4', '2200', A],
  ]),
  ...shapes('Forme Sol', true, [
    ['maj', '0232', G], ['min', '0231', G], ['7', '0212', G], ['m7', '0211', G],
    ['maj7', '0222', G], ['sus2', '0230', G], ['sus4', '0233', G], ['m7b5', '0111', G],
    ['dim7', '0101', G], ['6', '0202', G],
  ]),
  ...shapes('Forme Fa', true, [
    ['maj', '2010', F], ['min', '1013', F], ['7', '2310', F], ['m7', '1313', F],
    ['maj7', '2413', F], ['sus2', '0013', F], ['sus4', '3011', F], ['aug', '2110', F],
  ]),
  ...shapes('Forme Ré', true, [
    ['maj', '2220', D], ['min', '2210', D], ['m7', '2213', D], ['sus2', '2200', D],
    ['sus4', '0230', D], ['6', '2222', D], ['m7b5', '2212', B],
  ]),
  ...shapes(OPEN, false, [
    ['min', '0432', E], ['7', '1202', E], ['m7', '0202', E], ['maj7', '1302', E],
    ['m7b5', '0201', E], ['maj', '0331', 3], ['dim7', '0101', 1], ['dim7', '0101', E],
    ['dim7', '0101', 10],
  ]),
]

const SHAPES_BY_INSTRUMENT: Record<string, ShapeTemplate[]> = {
  guitar: GUITAR_SHAPES,
  ukulele: UKULELE_SHAPES,
}

export interface PlacedShape {
  frets: Frets
  family: string
}

function parseFrets(text: string): Frets {
  return [...text].map((c) => (c === 'x' ? 'x' : Number(c)))
}

/** Every known shape of a chord, placed at the lowest spot on the neck where it gives the requested root. */
export function getShapes(instrumentId: string, root: PitchClass, quality: string): PlacedShape[] {
  const out: PlacedShape[] = []
  for (const shape of SHAPES_BY_INSTRUMENT[instrumentId] ?? []) {
    if (shape.quality !== quality) continue
    const written = parseFrets(shape.frets)
    const up = pc(root - shape.root)
    if (up === 0) out.push({ frets: written, family: shape.family })
    if (!shape.movable) continue

    const lowest = Math.min(...written.filter((f): f is number => f !== 'x'))
    const shift = up === 0 ? 0 : up - 12 + lowest >= 0 ? up - 12 : up
    if (shift !== 0) {
      out.push({ frets: written.map((f) => (f === 'x' ? 'x' : f + shift)), family: shape.family })
    }
  }
  return out
}
