import type { FretValue } from '../music/chordShapes'

export interface Instrument {
  id: 'guitar' | 'ukulele'
  label: string
  /** MIDI note per open string, index 0 = lowest-numbered string (physically topmost in tab/diagram) to highest-numbered string (bottom). */
  tuning: number[]
  stringLabels: string[]
  numStrings: number
  /** A simple open chord used for rhythm/strum demonstrations. */
  demoChordFrets: FretValue[]
}
