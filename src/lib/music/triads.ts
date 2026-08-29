import { pc, type PitchClass } from './notes'
import type { Instrument } from '../instruments/types'
import type { FretValue } from './chordShapes'

export interface TriadQuality {
  id: string
  label: string
  symbol: string
  intervals: [number, number, number]
}

export const TRIAD_QUALITIES: TriadQuality[] = [
  { id: 'maj', label: 'Majeure', symbol: '', intervals: [0, 4, 7] },
  { id: 'min', label: 'Mineure', symbol: 'm', intervals: [0, 3, 7] },
  { id: 'dim', label: 'Diminuée', symbol: 'dim', intervals: [0, 3, 6] },
  { id: 'aug', label: 'Augmentée', symbol: 'aug', intervals: [0, 4, 8] },
]

export const INVERSION_LABELS = ['Fondamentale', '1er renversement', '2e renversement']

export interface TriadVoicing {
  frets: FretValue[]
  stringSet: [number, number, number]
  baseFret: number
}

export function getStringSets(numStrings: number): [number, number, number][] {
  const sets: [number, number, number][] = []
  for (let i = 0; i <= numStrings - 3; i++) sets.push([i, i + 1, i + 2])
  return sets
}

const cache = new Map<string, TriadVoicing | null>()

export function findTriadVoicing(
  instrument: Instrument,
  root: PitchClass,
  quality: TriadQuality,
  stringSet: [number, number, number],
  inversion: 0 | 1 | 2,
  maxFret = 15,
): TriadVoicing | null {
  const key = `${instrument.id}-${root}-${quality.id}-${stringSet.join('')}-${inversion}`
  if (cache.has(key)) return cache.get(key)!

  const requiredPcs = quality.intervals.map((iv) => pc(root + iv))
  const bassPc = requiredPcs[inversion]
  const { tuning } = instrument

  let best: { frets: [number, number, number]; maxFret: number; span: number } | null = null

  for (let f0 = 0; f0 <= maxFret; f0++) {
    const p0 = pc(tuning[stringSet[0]] + f0)
    if (!requiredPcs.includes(p0)) continue
    for (let f1 = 0; f1 <= maxFret; f1++) {
      const p1 = pc(tuning[stringSet[1]] + f1)
      if (!requiredPcs.includes(p1) || p1 === p0) continue
      for (let f2 = 0; f2 <= maxFret; f2++) {
        const p2 = pc(tuning[stringSet[2]] + f2)
        if (!requiredPcs.includes(p2) || p2 === p0 || p2 === p1) continue

        const pitches = [
          { midi: tuning[stringSet[0]] + f0, pc: p0 },
          { midi: tuning[stringSet[1]] + f1, pc: p1 },
          { midi: tuning[stringSet[2]] + f2, pc: p2 },
        ]
        const lowest = pitches.reduce((a, b) => (b.midi < a.midi ? b : a))
        if (lowest.pc !== bassPc) continue

        const frets: [number, number, number] = [f0, f1, f2]
        const maxF = Math.max(f0, f1, f2)
        const span = maxF - Math.min(f0, f1, f2)
        if (!best || maxF < best.maxFret || (maxF === best.maxFret && span < best.span)) {
          best = { frets, maxFret: maxF, span }
        }
      }
    }
  }

  if (!best) {
    cache.set(key, null)
    return null
  }

  const frets: FretValue[] = new Array(instrument.numStrings).fill('x')
  stringSet.forEach((s, i) => {
    frets[s] = best!.frets[i]
  })
  const fretted = best.frets.filter((f) => f > 0)
  const baseFret = best.maxFret <= 4 ? 1 : (fretted.length ? Math.min(...fretted) : 1)

  const result: TriadVoicing = { frets, stringSet, baseFret }
  cache.set(key, result)
  return result
}
