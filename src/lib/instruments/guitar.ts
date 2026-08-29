import type { Instrument } from './types'

export const GUITAR: Instrument = {
  id: 'guitar',
  label: 'Guitare',
  tuning: [40, 45, 50, 55, 59, 64],
  stringLabels: ['E', 'A', 'D', 'G', 'B', 'e'],
  numStrings: 6,
  demoChordFrets: [0, 2, 2, 0, 0, 0], // Mi mineur ouvert
}
