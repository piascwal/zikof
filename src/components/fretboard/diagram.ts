import type { Frets } from '../../lib/music/chordShapes'

export interface DiagramData {
  frets: Frets
  baseFret: number
  barre?: { fret: number; from: number; to: number }
  /** Doigt conseillé par corde (1 à 4). */
  fingers?: (number | null)[]
}

/** Cases à dessiner : 4, ou davantage si la position s'étend plus loin. */
export function diagramRows({ frets, baseFret }: DiagramData): number {
  const highest = Math.max(0, ...frets.filter((f): f is number => f !== 'x'))
  return Math.max(4, highest - baseFret + 1)
}
