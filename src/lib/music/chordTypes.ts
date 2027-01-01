import { degreeToSemitones } from './spelling'

export interface ChordQuality {
  id: string
  label: string
  symbol: string
  /** Degrees above the root: '1', 'b3', '5'... They drive both the intervals and the note names. */
  degrees: string[]
  intervals: number[]
  /** Intervals a voicing may leave out without changing the chord (the perfect 5th, when enough notes remain). */
  optional?: number[]
}

function quality(id: string, label: string, symbol: string, degrees: string, optional?: number[]): ChordQuality {
  const list = degrees.split(' ')
  return { id, label, symbol, degrees: list, intervals: list.map(degreeToSemitones), optional }
}

// 6 and m6 keep their 5th: without it C6 is just Am, and Cm6 is Adim.
// 9ths keep their 7th: without it C9 is just Cadd9.
export const CHORD_QUALITIES: ChordQuality[] = [
  quality('maj', 'Majeur', '', '1 3 5'),
  quality('min', 'Mineur', 'm', '1 b3 5'),
  quality('5', 'Power chord', '5', '1 5'),
  quality('7', 'Septième de dominante', '7', '1 3 5 b7', [7]),
  quality('maj7', 'Majeur septième', 'maj7', '1 3 5 7', [7]),
  quality('m7', 'Mineur septième', 'm7', '1 b3 5 b7', [7]),
  quality('m7b5', 'Demi-diminué', 'm7b5', '1 b3 b5 b7'),
  quality('dim', 'Diminué', 'dim', '1 b3 b5'),
  quality('dim7', 'Septième diminuée', 'dim7', '1 b3 b5 bb7'),
  quality('aug', 'Augmenté', 'aug', '1 3 #5'),
  quality('sus2', 'Suspendu 2', 'sus2', '1 2 5'),
  quality('sus4', 'Suspendu 4', 'sus4', '1 4 5'),
  quality('7sus4', 'Septième suspendue', '7sus4', '1 4 5 b7', [7]),
  quality('6', 'Sixte', '6', '1 3 5 6'),
  quality('m6', 'Mineur sixte', 'm6', '1 b3 5 6'),
  quality('9', 'Neuvième', '9', '1 3 5 b7 9', [7]),
  quality('maj9', 'Majeur neuvième', 'maj9', '1 3 5 7 9', [7]),
  quality('m9', 'Mineur neuvième', 'm9', '1 b3 5 b7 9', [7]),
  quality('add9', 'Add9', 'add9', '1 3 5 9', [7]),
  quality('7#9', 'Septième neuvième augmentée', '7#9', '1 3 5 b7 #9', [7]),
]

export function getQuality(id: string): ChordQuality {
  const q = CHORD_QUALITIES.find((q) => q.id === id)
  if (!q) throw new Error(`Unknown chord quality: ${id}`)
  return q
}

/**
 * Does this set of intervals (0-11 above the root) really spell the chord?
 * Five-note chords don't fit on four strings: there, the root may be dropped
 * instead of the 5th, the other players or the listener's ear supplying it.
 */
export function spellsChord(quality: ChordQuality, played: Set<number>, numStrings: number): boolean {
  const tones = quality.intervals.map((iv) => iv % 12)
  if (![...played].every((iv) => tones.includes(iv))) return false
  const rootless = quality.intervals.length > numStrings
  const missing = quality.intervals.filter((iv) => !played.has(iv % 12))
  return missing.length <= 1 && missing.every((iv) => quality.optional?.includes(iv) || (rootless && iv === 0))
}
