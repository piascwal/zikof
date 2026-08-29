import { pc, type PitchClass } from './notes'
import type { Instrument } from '../instruments/types'

export interface ScaleMode {
  id: string
  label: string
  shortLabel: string
  intervals: number[]
  family: 'mode' | 'pentatonic' | 'other'
}

export const SCALE_MODES: ScaleMode[] = [
  { id: 'ionian', label: 'Ionien (majeur)', shortLabel: 'Ionien', intervals: [0, 2, 4, 5, 7, 9, 11], family: 'mode' },
  { id: 'dorian', label: 'Dorien', shortLabel: 'Dorien', intervals: [0, 2, 3, 5, 7, 9, 10], family: 'mode' },
  { id: 'phrygian', label: 'Phrygien', shortLabel: 'Phrygien', intervals: [0, 1, 3, 5, 7, 8, 10], family: 'mode' },
  { id: 'lydian', label: 'Lydien', shortLabel: 'Lydien', intervals: [0, 2, 4, 6, 7, 9, 11], family: 'mode' },
  { id: 'mixolydian', label: 'Mixolydien', shortLabel: 'Mixolydien', intervals: [0, 2, 4, 5, 7, 9, 10], family: 'mode' },
  { id: 'aeolian', label: 'Éolien (mineur naturel)', shortLabel: 'Éolien', intervals: [0, 2, 3, 5, 7, 8, 10], family: 'mode' },
  { id: 'locrian', label: 'Locrien', shortLabel: 'Locrien', intervals: [0, 1, 3, 5, 6, 8, 10], family: 'mode' },
  { id: 'majpenta', label: 'Pentatonique majeure', shortLabel: 'Penta. maj.', intervals: [0, 2, 4, 7, 9], family: 'pentatonic' },
  { id: 'minpenta', label: 'Pentatonique mineure', shortLabel: 'Penta. min.', intervals: [0, 3, 5, 7, 10], family: 'pentatonic' },
  { id: 'blues', label: 'Blues', shortLabel: 'Blues', intervals: [0, 3, 5, 6, 7, 10], family: 'other' },
  { id: 'harmonicminor', label: 'Mineure harmonique', shortLabel: 'Harm. min.', intervals: [0, 2, 3, 5, 7, 8, 11], family: 'other' },
  { id: 'melodicminor', label: 'Mineure mélodique', shortLabel: 'Mél. min.', intervals: [0, 2, 3, 5, 7, 9, 11], family: 'other' },
]

export function getMode(id: string): ScaleMode {
  const m = SCALE_MODES.find((m) => m.id === id)
  if (!m) throw new Error(`Unknown scale mode: ${id}`)
  return m
}

export interface ScaleNote {
  stringIndex: number
  fret: number
  pitchClass: PitchClass
  degreeIndex: number
  isRoot: boolean
}

const DEGREE_NAMES = ['1', 'b2/2', '2/b3', 'b3', '3', '4', 'b5', '5', 'b6/#5', '6', 'b7', '7']

export function degreeLabel(root: PitchClass, notePc: PitchClass): string {
  const semitones = pc(notePc - root)
  return DEGREE_NAMES[semitones] ?? String(semitones)
}

export function getScaleNotes(instrument: Instrument, root: PitchClass, modeId: string, maxFret = 15): ScaleNote[] {
  const mode = getMode(modeId)
  const set = new Set(mode.intervals.map((iv) => pc(root + iv)))
  const out: ScaleNote[] = []
  for (let s = 0; s < instrument.numStrings; s++) {
    for (let f = 0; f <= maxFret; f++) {
      const p = pc(instrument.tuning[s] + f)
      if (set.has(p)) {
        out.push({
          stringIndex: s,
          fret: f,
          pitchClass: p,
          degreeIndex: mode.intervals.indexOf(pc(p - root)),
          isRoot: p === root,
        })
      }
    }
  }
  return out
}

// Anchor pitch classes reused from the CAGED chord shapes, giving 5 practical
// neck positions for any scale/root, ordered low to high on the neck.
const CAGED_ANCHORS: { label: string; naturalRoot: PitchClass }[] = [
  { label: 'Position (forme Do)', naturalRoot: 0 },
  { label: 'Position (forme Sol)', naturalRoot: 7 },
  { label: 'Position (forme Mi)', naturalRoot: 4 },
  { label: 'Position (forme Ré)', naturalRoot: 2 },
  { label: 'Position (forme La)', naturalRoot: 9 },
]

export interface ScalePosition {
  label: string
  startFret: number
  endFret: number
}

export function getScalePositions(root: PitchClass): ScalePosition[] {
  const positions = CAGED_ANCHORS.map((a) => {
    const shift = pc(root - a.naturalRoot)
    const startFret = Math.max(0, shift - 1)
    return { label: a.label, startFret, endFret: startFret + 4 }
  })
  const seen = new Set<number>()
  return positions
    .filter((p) => (seen.has(p.startFret) ? false : (seen.add(p.startFret), true)))
    .sort((a, b) => a.startFret - b.startFret)
}
