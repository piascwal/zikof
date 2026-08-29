export type StrumStep = 'D' | 'U' | '-'

export interface RhythmPattern {
  id: string
  label: string
  timeSignature: string
  steps: StrumStep[]
}

export const RHYTHM_PATTERNS: RhythmPattern[] = [
  { id: 'quarters', label: 'Descendant simple', timeSignature: '4/4', steps: ['D', '-', 'D', '-', 'D', '-', 'D', '-'] },
  { id: 'downup', label: 'Descendant / Montant', timeSignature: '4/4', steps: ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'] },
  { id: 'pop', label: 'Pop / Rock', timeSignature: '4/4', steps: ['D', '-', 'D', 'U', '-', 'U', 'D', 'U'] },
  { id: 'ballad', label: 'Ballade', timeSignature: '4/4', steps: ['D', '-', '-', 'U', 'D', 'U', '-', 'U'] },
  { id: 'country', label: 'Country roulé', timeSignature: '4/4', steps: ['D', '-', 'D', 'U', 'D', 'U', 'D', 'U'] },
  { id: 'reggae', label: 'Reggae (contretemps)', timeSignature: '4/4', steps: ['-', 'U', '-', 'U', '-', 'U', '-', 'U'] },
  { id: 'waltz', label: 'Valse', timeSignature: '3/4', steps: ['D', '-', '-', 'D', '-', '-'] },
  { id: 'waltzroll', label: 'Valse roulée', timeSignature: '3/4', steps: ['D', '-', 'U', 'D', '-', 'U'] },
]

/** Open E minor, low to high — used as the demonstration chord. */
export const DEMO_CHORD_FRETS: (number | 'x')[] = [0, 2, 2, 0, 0, 0]
