export type CellValue = number | 'x' | null

export const COLS_PER_MEASURE = 16
export const NUM_STRINGS = 6

export interface Measure {
  /** [stringIndex][columnIndex], 6 strings × 16 sixteenth-note slots. */
  cells: CellValue[][]
}

export interface TabProject {
  title: string
  bpm: number
  measures: Measure[]
}

export function emptyMeasure(): Measure {
  return { cells: Array.from({ length: NUM_STRINGS }, () => Array(COLS_PER_MEASURE).fill(null)) }
}

export function emptyProject(): TabProject {
  return { title: 'Nouvelle tablature', bpm: 100, measures: [emptyMeasure(), emptyMeasure()] }
}
