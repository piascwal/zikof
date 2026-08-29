import { pc, type PitchClass } from './notes'

export type FretValue = number | 'x'
export type Frets = FretValue[] // length 6, index 0 = low E ... index 5 = high e

export interface ChordVoicing {
  id: string
  root: PitchClass
  quality: string
  frets: Frets
  baseFret: number
  shapeName: string
  barre?: { fret: number; from: number; to: number }
}

interface ShapeTemplate {
  family: 'E' | 'A' | 'D' | 'C' | 'G'
  quality: string
  naturalRoot: PitchClass
  frets: Frets
}

const FAMILY_LABEL: Record<ShapeTemplate['family'], string> = {
  E: 'Forme Mi',
  A: 'Forme La',
  D: 'Forme Ré',
  C: 'Forme Do',
  G: 'Forme Sol',
}

// Hand-verified CAGED templates, expressed at their natural (open) root position.
const SHAPE_TEMPLATES: ShapeTemplate[] = [
  // --- E shape (natural root E, pc 4) ---
  { family: 'E', quality: 'maj', naturalRoot: 4, frets: [0, 2, 2, 1, 0, 0] },
  { family: 'E', quality: 'min', naturalRoot: 4, frets: [0, 2, 2, 0, 0, 0] },
  { family: 'E', quality: '7', naturalRoot: 4, frets: [0, 2, 0, 1, 0, 0] },
  { family: 'E', quality: 'm7', naturalRoot: 4, frets: [0, 2, 0, 0, 0, 0] },
  { family: 'E', quality: 'maj7', naturalRoot: 4, frets: [0, 2, 1, 1, 0, 0] },
  { family: 'E', quality: '6', naturalRoot: 4, frets: [0, 2, 2, 1, 2, 0] },
  { family: 'E', quality: 'm6', naturalRoot: 4, frets: [0, 2, 2, 0, 2, 0] },
  { family: 'E', quality: 'sus2', naturalRoot: 4, frets: [0, 2, 4, 4, 0, 0] },
  { family: 'E', quality: 'sus4', naturalRoot: 4, frets: [0, 2, 2, 2, 0, 0] },

  // --- A shape (natural root A, pc 9) ---
  { family: 'A', quality: 'maj', naturalRoot: 9, frets: ['x', 0, 2, 2, 2, 0] },
  { family: 'A', quality: 'min', naturalRoot: 9, frets: ['x', 0, 2, 2, 1, 0] },
  { family: 'A', quality: '7', naturalRoot: 9, frets: ['x', 0, 2, 0, 2, 0] },
  { family: 'A', quality: 'm7', naturalRoot: 9, frets: ['x', 0, 2, 0, 1, 0] },
  { family: 'A', quality: 'maj7', naturalRoot: 9, frets: ['x', 0, 2, 1, 2, 0] },
  { family: 'A', quality: '6', naturalRoot: 9, frets: ['x', 0, 2, 2, 2, 2] },
  { family: 'A', quality: 'm6', naturalRoot: 9, frets: ['x', 0, 2, 2, 1, 2] },
  { family: 'A', quality: 'sus2', naturalRoot: 9, frets: ['x', 0, 2, 2, 0, 0] },
  { family: 'A', quality: 'sus4', naturalRoot: 9, frets: ['x', 0, 2, 2, 3, 0] },

  // --- D shape (natural root D, pc 2) ---
  { family: 'D', quality: 'maj', naturalRoot: 2, frets: ['x', 'x', 0, 2, 3, 2] },
  { family: 'D', quality: 'min', naturalRoot: 2, frets: ['x', 'x', 0, 2, 3, 1] },
  { family: 'D', quality: '7', naturalRoot: 2, frets: ['x', 'x', 0, 2, 1, 2] },
  { family: 'D', quality: 'm7', naturalRoot: 2, frets: ['x', 'x', 0, 2, 1, 1] },
  { family: 'D', quality: 'maj7', naturalRoot: 2, frets: ['x', 'x', 0, 2, 2, 2] },
  { family: 'D', quality: '6', naturalRoot: 2, frets: ['x', 'x', 0, 2, 0, 2] },
  { family: 'D', quality: 'sus2', naturalRoot: 2, frets: ['x', 'x', 0, 2, 3, 0] },
  { family: 'D', quality: 'sus4', naturalRoot: 2, frets: ['x', 'x', 0, 2, 3, 3] },

  // --- C shape (natural root C, pc 0) ---
  { family: 'C', quality: 'maj', naturalRoot: 0, frets: ['x', 3, 2, 0, 1, 0] },
  { family: 'C', quality: '7', naturalRoot: 0, frets: ['x', 3, 2, 3, 1, 0] },
  { family: 'C', quality: 'maj7', naturalRoot: 0, frets: ['x', 3, 2, 0, 0, 0] },
  { family: 'C', quality: '6', naturalRoot: 0, frets: ['x', 3, 2, 2, 1, 0] },
  { family: 'C', quality: 'sus2', naturalRoot: 0, frets: ['x', 3, 0, 0, 3, 3] },
  { family: 'C', quality: 'sus4', naturalRoot: 0, frets: ['x', 3, 3, 0, 1, 1] },

  // --- G shape (natural root G, pc 7) ---
  { family: 'G', quality: 'maj', naturalRoot: 7, frets: [3, 2, 0, 0, 0, 3] },
  { family: 'G', quality: '7', naturalRoot: 7, frets: [3, 2, 0, 0, 0, 1] },
  { family: 'G', quality: 'maj7', naturalRoot: 7, frets: [3, 2, 0, 0, 0, 2] },
  { family: 'G', quality: '6', naturalRoot: 7, frets: [3, 2, 0, 0, 0, 0] },
  { family: 'G', quality: 'sus2', naturalRoot: 7, frets: [3, 0, 0, 0, 3, 3] },
  { family: 'G', quality: 'sus4', naturalRoot: 7, frets: [3, 3, 0, 0, 1, 3] },
]

function transpose(template: ShapeTemplate, root: PitchClass, octaveUp: boolean): ChordVoicing | null {
  const shift = pc(root - template.naturalRoot) + (octaveUp ? 12 : 0)
  const frets: Frets = template.frets.map((f) => (f === 'x' ? 'x' : f + shift))
  const fretted = frets.filter((f): f is number => f !== 'x')
  if (fretted.length === 0) return null
  const maxFret = Math.max(...fretted)
  if (maxFret > 17) return null

  const barredStrings = template.frets
    .map((f, i) => (f === 0 ? i : -1))
    .filter((i) => i >= 0)
  let barre: ChordVoicing['barre']
  if (shift > 0 && barredStrings.length >= 2) {
    barre = { fret: shift, from: barredStrings[0], to: barredStrings[barredStrings.length - 1] }
  }

  const minFret = Math.min(...fretted.filter((f) => f > 0), maxFret)
  const baseFret = maxFret <= 4 ? 1 : minFret

  return {
    id: `${template.family}-${template.quality}-${root}-${octaveUp ? 'hi' : 'lo'}`,
    root,
    quality: template.quality,
    frets,
    baseFret,
    shapeName: FAMILY_LABEL[template.family],
    barre,
  }
}

export function getShapeVoicings(root: PitchClass, quality: string): ChordVoicing[] {
  const out: ChordVoicing[] = []
  for (const t of SHAPE_TEMPLATES) {
    if (t.quality !== quality) continue
    const base = transpose(t, root, false)
    if (base) out.push(base)
    const hi = transpose(t, root, true)
    if (hi && hi.baseFret > 4) out.push(hi)
  }
  return out
}
