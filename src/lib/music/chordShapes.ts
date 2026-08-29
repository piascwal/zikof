import { pc, type PitchClass } from './notes'

export type FretValue = number | 'x'
export type Frets = FretValue[] // index 0 = topmost string in tab/diagram ... index N-1 = bottom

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
  family: string
  quality: string
  naturalRoot: PitchClass
  frets: Frets
}

// Hand-verified CAGED templates (guitar), expressed at their natural (open) root position.
const GUITAR_SHAPE_TEMPLATES: ShapeTemplate[] = [
  // --- E shape (natural root E, pc 4) ---
  { family: 'Forme Mi', quality: 'maj', naturalRoot: 4, frets: [0, 2, 2, 1, 0, 0] },
  { family: 'Forme Mi', quality: 'min', naturalRoot: 4, frets: [0, 2, 2, 0, 0, 0] },
  { family: 'Forme Mi', quality: '7', naturalRoot: 4, frets: [0, 2, 0, 1, 0, 0] },
  { family: 'Forme Mi', quality: 'm7', naturalRoot: 4, frets: [0, 2, 0, 0, 0, 0] },
  { family: 'Forme Mi', quality: 'maj7', naturalRoot: 4, frets: [0, 2, 1, 1, 0, 0] },
  { family: 'Forme Mi', quality: '6', naturalRoot: 4, frets: [0, 2, 2, 1, 2, 0] },
  { family: 'Forme Mi', quality: 'm6', naturalRoot: 4, frets: [0, 2, 2, 0, 2, 0] },
  { family: 'Forme Mi', quality: 'sus2', naturalRoot: 4, frets: [0, 2, 4, 4, 0, 0] },
  { family: 'Forme Mi', quality: 'sus4', naturalRoot: 4, frets: [0, 2, 2, 2, 0, 0] },

  // --- A shape (natural root A, pc 9) ---
  { family: 'Forme La', quality: 'maj', naturalRoot: 9, frets: ['x', 0, 2, 2, 2, 0] },
  { family: 'Forme La', quality: 'min', naturalRoot: 9, frets: ['x', 0, 2, 2, 1, 0] },
  { family: 'Forme La', quality: '7', naturalRoot: 9, frets: ['x', 0, 2, 0, 2, 0] },
  { family: 'Forme La', quality: 'm7', naturalRoot: 9, frets: ['x', 0, 2, 0, 1, 0] },
  { family: 'Forme La', quality: 'maj7', naturalRoot: 9, frets: ['x', 0, 2, 1, 2, 0] },
  { family: 'Forme La', quality: '6', naturalRoot: 9, frets: ['x', 0, 2, 2, 2, 2] },
  { family: 'Forme La', quality: 'm6', naturalRoot: 9, frets: ['x', 0, 2, 2, 1, 2] },
  { family: 'Forme La', quality: 'sus2', naturalRoot: 9, frets: ['x', 0, 2, 2, 0, 0] },
  { family: 'Forme La', quality: 'sus4', naturalRoot: 9, frets: ['x', 0, 2, 2, 3, 0] },

  // --- D shape (natural root D, pc 2) ---
  { family: 'Forme Ré', quality: 'maj', naturalRoot: 2, frets: ['x', 'x', 0, 2, 3, 2] },
  { family: 'Forme Ré', quality: 'min', naturalRoot: 2, frets: ['x', 'x', 0, 2, 3, 1] },
  { family: 'Forme Ré', quality: '7', naturalRoot: 2, frets: ['x', 'x', 0, 2, 1, 2] },
  { family: 'Forme Ré', quality: 'm7', naturalRoot: 2, frets: ['x', 'x', 0, 2, 1, 1] },
  { family: 'Forme Ré', quality: 'maj7', naturalRoot: 2, frets: ['x', 'x', 0, 2, 2, 2] },
  { family: 'Forme Ré', quality: '6', naturalRoot: 2, frets: ['x', 'x', 0, 2, 0, 2] },
  { family: 'Forme Ré', quality: 'sus2', naturalRoot: 2, frets: ['x', 'x', 0, 2, 3, 0] },
  { family: 'Forme Ré', quality: 'sus4', naturalRoot: 2, frets: ['x', 'x', 0, 2, 3, 3] },

  // --- C shape (natural root C, pc 0) ---
  { family: 'Forme Do', quality: 'maj', naturalRoot: 0, frets: ['x', 3, 2, 0, 1, 0] },
  { family: 'Forme Do', quality: '7', naturalRoot: 0, frets: ['x', 3, 2, 3, 1, 0] },
  { family: 'Forme Do', quality: 'maj7', naturalRoot: 0, frets: ['x', 3, 2, 0, 0, 0] },
  { family: 'Forme Do', quality: '6', naturalRoot: 0, frets: ['x', 3, 2, 2, 1, 0] },
  { family: 'Forme Do', quality: 'sus2', naturalRoot: 0, frets: ['x', 3, 0, 0, 3, 3] },
  { family: 'Forme Do', quality: 'sus4', naturalRoot: 0, frets: ['x', 3, 3, 0, 1, 1] },

  // --- G shape (natural root G, pc 7) ---
  { family: 'Forme Sol', quality: 'maj', naturalRoot: 7, frets: [3, 2, 0, 0, 0, 3] },
  { family: 'Forme Sol', quality: '7', naturalRoot: 7, frets: [3, 2, 0, 0, 0, 1] },
  { family: 'Forme Sol', quality: 'maj7', naturalRoot: 7, frets: [3, 2, 0, 0, 0, 2] },
  { family: 'Forme Sol', quality: '6', naturalRoot: 7, frets: [3, 2, 0, 0, 0, 0] },
  { family: 'Forme Sol', quality: 'sus2', naturalRoot: 7, frets: [3, 0, 0, 0, 3, 3] },
  { family: 'Forme Sol', quality: 'sus4', naturalRoot: 7, frets: [3, 3, 0, 0, 1, 3] },
]

// Hand-verified ukulele templates (GCEA), expressed at their natural (open) root position.
// Strings, index 0..3: G, C, E, A.
const UKULELE_SHAPE_TEMPLATES: ShapeTemplate[] = [
  // --- "Do" shape (natural root C, pc 0) ---
  { family: 'Forme Do', quality: 'maj', naturalRoot: 0, frets: [0, 0, 0, 3] },
  { family: 'Forme Do', quality: 'min', naturalRoot: 0, frets: [0, 3, 3, 3] },
  { family: 'Forme Do', quality: '7', naturalRoot: 0, frets: [0, 0, 0, 1] },
  { family: 'Forme Do', quality: 'maj7', naturalRoot: 0, frets: [0, 0, 0, 2] },

  // --- "La" shape (natural root A, pc 9) ---
  { family: 'Forme La', quality: 'maj', naturalRoot: 9, frets: [2, 1, 0, 0] },
  { family: 'Forme La', quality: 'min', naturalRoot: 9, frets: [2, 0, 0, 0] },
  { family: 'Forme La', quality: '7', naturalRoot: 9, frets: [0, 1, 0, 0] },
  { family: 'Forme La', quality: 'maj7', naturalRoot: 9, frets: [1, 1, 0, 0] },
]

const TEMPLATES_BY_INSTRUMENT: Record<string, ShapeTemplate[]> = {
  guitar: GUITAR_SHAPE_TEMPLATES,
  ukulele: UKULELE_SHAPE_TEMPLATES,
}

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
    shapeName: template.family,
    barre,
  }
}

export function getShapeVoicings(instrumentId: string, root: PitchClass, quality: string): ChordVoicing[] {
  const templates = TEMPLATES_BY_INSTRUMENT[instrumentId] ?? []
  const out: ChordVoicing[] = []
  for (const t of templates) {
    if (t.quality !== quality) continue
    const base = transpose(t, root, false)
    if (base) out.push(base)
    const hi = transpose(t, root, true)
    if (hi && hi.baseFret > 4) out.push(hi)
  }
  return out
}
