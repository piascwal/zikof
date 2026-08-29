import type { Instrument } from './types'

export const UKULELE: Instrument = {
  id: 'ukulele',
  label: 'Ukulélé',
  // Accordage réentrant standard : Sol4, Do4, Mi4, La4
  tuning: [67, 60, 64, 69],
  stringLabels: ['G', 'C', 'E', 'A'],
  numStrings: 4,
  demoChordFrets: [0, 0, 0, 3], // Do majeur ouvert
}
