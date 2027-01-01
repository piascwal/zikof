import type { NoteNaming, PitchClass } from './notes'
import { spelledNames } from './spelling'

export interface IntervalInfo {
  semitones: number
  symbol: string
  name: string
}

export const INTERVALS: IntervalInfo[] = [
  { semitones: 0, symbol: 'R', name: 'Fondamentale (unisson)' },
  { semitones: 1, symbol: 'b2', name: 'Seconde mineure' },
  { semitones: 2, symbol: '2', name: 'Seconde majeure' },
  { semitones: 3, symbol: 'b3', name: 'Tierce mineure' },
  { semitones: 4, symbol: '3', name: 'Tierce majeure' },
  { semitones: 5, symbol: '4', name: 'Quarte juste' },
  { semitones: 6, symbol: 'b5 / #4', name: 'Quinte diminuée (triton)' },
  { semitones: 7, symbol: '5', name: 'Quinte juste' },
  { semitones: 8, symbol: '#5 / b6', name: 'Quinte augmentée / Sixte mineure' },
  { semitones: 9, symbol: '6', name: 'Sixte majeure' },
  { semitones: 10, symbol: 'b7', name: 'Septième mineure' },
  { semitones: 11, symbol: '7', name: 'Septième majeure' },
  { semitones: 12, symbol: '8', name: 'Octave' },
]

export function formatStep(semitones: number): string {
  if (semitones % 2 === 0) return String(semitones / 2)
  const whole = Math.floor(semitones / 2)
  return whole === 0 ? '½' : `${whole}½`
}

/** Tone/semitone gaps between consecutive notes of an ascending interval list. */
export function stepsBetween(intervals: number[]): string[] {
  const steps: string[] = []
  for (let i = 1; i < intervals.length; i++) {
    steps.push(formatStep(intervals[i] - intervals[i - 1]))
  }
  return steps
}

export interface ScaleDegree {
  roman: string
  frenchName: string
  semitones: number
  quality: 'maj' | 'min' | 'dim'
}

/** Harmonisation de la gamme majeure : la triade obtenue en empilant des tierces sur chaque degré. */
export const MAJOR_SCALE_DEGREES: ScaleDegree[] = [
  { roman: 'I', frenchName: 'Tonique', semitones: 0, quality: 'maj' },
  { roman: 'ii', frenchName: 'Sus-tonique', semitones: 2, quality: 'min' },
  { roman: 'iii', frenchName: 'Médiante', semitones: 4, quality: 'min' },
  { roman: 'IV', frenchName: 'Sous-dominante', semitones: 5, quality: 'maj' },
  { roman: 'V', frenchName: 'Dominante', semitones: 7, quality: 'maj' },
  { roman: 'vi', frenchName: 'Sus-dominante', semitones: 9, quality: 'min' },
  { roman: 'vii°', frenchName: 'Sensible', semitones: 11, quality: 'dim' },
]

const MAJOR_DEGREES = ['1', '2', '3', '4', '5', '6', '7']

/** The seven chords of a major key, spelled in that key: F major gives Bb as its IV, not A#. */
export function majorKeyChordNames(root: PitchClass, naming: NoteNaming = 'letters'): string[] {
  const symbols = { maj: '', min: 'm', dim: 'dim' }
  return spelledNames(root, MAJOR_DEGREES, naming).map((name, i) => name + symbols[MAJOR_SCALE_DEGREES[i].quality])
}

export interface Progression {
  id: string
  style: string
  roman: string
  /** Indices into MAJOR_SCALE_DEGREES. */
  degreeIndices: number[]
}

/** Common major-key chord progressions, referenced by scale degree so they transpose to any root. */
export const PROGRESSIONS: Progression[] = [
  { id: 'pop', style: 'Pop', roman: 'I – V – vi – IV', degreeIndices: [0, 4, 5, 3] },
  { id: 'doowop', style: 'Cinquante / Doo-wop', roman: 'I – vi – IV – V', degreeIndices: [0, 5, 3, 4] },
  { id: 'bluesrock', style: 'Blues / Rock', roman: 'I – IV – V', degreeIndices: [0, 3, 4] },
  { id: 'jazz', style: 'Jazz', roman: 'ii – V – I', degreeIndices: [1, 4, 0] },
  { id: 'folk', style: 'Folk / Country', roman: 'I – IV – V – I', degreeIndices: [0, 3, 4, 0] },
  { id: 'balladpunk', style: 'Ballade / Pop-punk', roman: 'vi – IV – I – V', degreeIndices: [5, 3, 0, 4] },
]
