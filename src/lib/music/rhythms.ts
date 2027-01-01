export type StrumStep = 'D' | 'U' | '-'

export interface RhythmPattern {
  id: string
  label: string
  timeSignature: string
  /** One step per eighth note: beats fall on even indices. */
  steps: StrumStep[]
  /** Croches ternaires (long-court), comme dans le blues. */
  swing?: boolean
}

export const RHYTHM_PATTERNS: RhythmPattern[] = [
  { id: 'quarters', label: 'Descendant simple', timeSignature: '4/4', steps: ['D', '-', 'D', '-', 'D', '-', 'D', '-'] },
  { id: 'downup', label: 'Descendant / Montant', timeSignature: '4/4', steps: ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'] },
  { id: 'rock8', label: 'Rock en croches', timeSignature: '4/4', steps: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D'] },
  { id: 'pop', label: 'Pop / Rock', timeSignature: '4/4', steps: ['D', '-', 'D', 'U', '-', 'U', 'D', 'U'] },
  { id: 'ballad', label: 'Ballade', timeSignature: '4/4', steps: ['D', '-', '-', 'U', 'D', 'U', '-', 'U'] },
  { id: 'country', label: 'Country roulé', timeSignature: '4/4', steps: ['D', '-', 'D', 'U', 'D', 'U', 'D', 'U'] },
  { id: 'shuffle', label: 'Shuffle blues', timeSignature: '4/4', steps: ['D', '-', 'D', 'U', 'D', '-', 'D', 'U'], swing: true },
  { id: 'swing', label: 'Swing à la noire', timeSignature: '4/4', steps: ['D', '-', 'D', '-', 'D', '-', 'D', '-'], swing: true },
  { id: 'reggae', label: 'Reggae (contretemps)', timeSignature: '4/4', steps: ['-', 'U', '-', 'U', '-', 'U', '-', 'U'] },
  { id: 'waltz', label: 'Valse', timeSignature: '3/4', steps: ['D', '-', 'D', '-', 'D', '-'] },
  { id: 'waltzroll', label: 'Valse roulée', timeSignature: '3/4', steps: ['D', '-', 'D', 'U', 'D', 'U'] },
]
