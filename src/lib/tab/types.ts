export type CellValue = number | 'x' | null

export const COLS_PER_MEASURE = 16

export interface Measure {
  /** [stringIndex][columnIndex] */
  cells: CellValue[][]
}

export interface TabProject {
  title: string
  bpm: number
  measures: Measure[]
}

export function emptyMeasure(numStrings: number): Measure {
  return { cells: Array.from({ length: numStrings }, () => Array(COLS_PER_MEASURE).fill(null)) }
}

export function emptyProject(numStrings: number): TabProject {
  return { title: 'Nouvelle tablature', bpm: 100, measures: [emptyMeasure(numStrings), emptyMeasure(numStrings)] }
}
