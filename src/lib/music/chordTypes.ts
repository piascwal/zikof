export interface ChordQuality {
  id: string
  label: string
  symbol: string
  intervals: number[]
  /** Intervals that may be omitted by a voicing search if there is no room (5th is the classic one). */
  optional?: number[]
}

export const CHORD_QUALITIES: ChordQuality[] = [
  { id: 'maj', label: 'Majeur', symbol: '', intervals: [0, 4, 7] },
  { id: 'min', label: 'Mineur', symbol: 'm', intervals: [0, 3, 7] },
  { id: '7', label: 'Septième de dominante', symbol: '7', intervals: [0, 4, 7, 10], optional: [7] },
  { id: 'maj7', label: 'Majeur septième', symbol: 'maj7', intervals: [0, 4, 7, 11], optional: [7] },
  { id: 'm7', label: 'Mineur septième', symbol: 'm7', intervals: [0, 3, 7, 10], optional: [7] },
  { id: 'm7b5', label: 'Demi-diminué', symbol: 'm7b5', intervals: [0, 3, 6, 10] },
  { id: 'dim', label: 'Diminué', symbol: 'dim', intervals: [0, 3, 6] },
  { id: 'dim7', label: 'Septième diminuée', symbol: 'dim7', intervals: [0, 3, 6, 9] },
  { id: 'aug', label: 'Augmenté', symbol: 'aug', intervals: [0, 4, 8] },
  { id: 'sus2', label: 'Suspendu 2', symbol: 'sus2', intervals: [0, 2, 7] },
  { id: 'sus4', label: 'Suspendu 4', symbol: 'sus4', intervals: [0, 5, 7] },
  { id: '6', label: 'Sixte', symbol: '6', intervals: [0, 4, 7, 9], optional: [7] },
  { id: 'm6', label: 'Mineur sixte', symbol: 'm6', intervals: [0, 3, 7, 9], optional: [7] },
  { id: '9', label: 'Neuvième', symbol: '9', intervals: [0, 4, 7, 10, 14], optional: [7, 10] },
  { id: 'maj9', label: 'Majeur neuvième', symbol: 'maj9', intervals: [0, 4, 7, 11, 14], optional: [7] },
  { id: 'm9', label: 'Mineur neuvième', symbol: 'm9', intervals: [0, 3, 7, 10, 14], optional: [7, 10] },
  { id: 'add9', label: 'Add9', symbol: 'add9', intervals: [0, 4, 7, 14], optional: [7] },
]

export function getQuality(id: string): ChordQuality {
  const q = CHORD_QUALITIES.find((q) => q.id === id)
  if (!q) throw new Error(`Unknown chord quality: ${id}`)
  return q
}
