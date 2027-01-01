import { pc, type NoteNaming, type PitchClass } from './notes'

/**
 * Enharmonic spelling. A chord or scale tone takes its letter from its degree,
 * never from its pitch: the 4th of F is a B-something, hence Bb and not A#.
 */

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const LETTERS_SOLFEGE = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si']
const LETTER_PCS = [0, 2, 4, 5, 7, 9, 11]
const MAJOR_STEPS = LETTER_PCS

export interface SpelledNote {
  /** 0 = C ... 6 = B */
  letter: number
  /** -2 = double flat ... 2 = double sharp */
  accidental: number
}

/** Used when both spellings of a black key are equally simple. */
const PREFERRED_ACCIDENTAL: Record<number, 1 | -1> = { 1: 1, 3: -1, 6: 1, 8: -1, 10: -1 }

function parseDegree(degree: string): { offset: number; number: number } {
  const match = /^([b#]*)(\d+)$/.exec(degree)
  if (!match) throw new Error(`Invalid degree: ${degree}`)
  const offset = [...match[1]].reduce((sum, c) => sum + (c === '#' ? 1 : -1), 0)
  return { offset, number: Number(match[2]) }
}

/** 'b3' -> 3, '#4' -> 6, '9' -> 14 */
export function degreeToSemitones(degree: string): number {
  const { offset, number } = parseDegree(degree)
  return MAJOR_STEPS[(number - 1) % 7] + 12 * Math.floor((number - 1) / 7) + offset
}

function spellDegree(root: SpelledNote, degree: string): SpelledNote {
  const letter = (root.letter + parseDegree(degree).number - 1) % 7
  const target = pc(LETTER_PCS[root.letter] + root.accidental + degreeToSemitones(degree))
  const diff = pc(target - LETTER_PCS[letter])
  return { letter, accidental: diff > 6 ? diff - 12 : diff }
}

/** Simplest spelling of the root for this set of degrees: Db major, but C# minor. */
export function spellRoot(root: PitchClass, degrees: string[]): SpelledNote {
  const p = pc(root)
  const natural = LETTER_PCS.indexOf(p)
  if (natural >= 0) return { letter: natural, accidental: 0 }

  const preferred = PREFERRED_ACCIDENTAL[p]
  const candidates = [preferred, -preferred].map((accidental) => ({
    letter: LETTER_PCS.indexOf(pc(p - accidental)),
    accidental,
  }))
  const cost = (r: SpelledNote) =>
    degrees.reduce((sum, d) => sum + spellDegree(r, d).accidental ** 2, 0)
  return cost(candidates[1]) < cost(candidates[0]) ? candidates[1] : candidates[0]
}

export function formatSpelled(note: SpelledNote, naming: NoteNaming = 'letters'): string {
  const sign = note.accidental < 0 ? 'b' : '#'
  return (naming === 'solfege' ? LETTERS_SOLFEGE : LETTERS)[note.letter] + sign.repeat(Math.abs(note.accidental))
}

export function spelledNames(root: PitchClass, degrees: string[], naming: NoteNaming = 'letters'): string[] {
  const spelledRoot = spellRoot(root, degrees)
  return degrees.map((d) => formatSpelled(spellDegree(spelledRoot, d), naming))
}
