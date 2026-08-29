import { noteName, pc, type NoteNaming, type PitchClass } from './notes'
import { CHORD_QUALITIES, getQuality } from './chordTypes'
import { getShapeVoicings, type ChordVoicing } from './chordShapes'
import { findVoicings } from './voicingSearch'
import type { Instrument } from '../instruments/types'

export { CHORD_QUALITIES }
export type { ChordVoicing }

export function chordLabel(root: PitchClass, qualityId: string, naming: NoteNaming = 'letters'): string {
  const q = getQuality(qualityId)
  return `${noteName(root, naming)}${q.symbol}`
}

export function chordToneNames(root: PitchClass, qualityId: string, naming: NoteNaming = 'letters'): string[] {
  const q = getQuality(qualityId)
  return q.intervals.map((iv) => noteName(pc(root + iv), naming))
}

export function getVoicings(instrument: Instrument, root: PitchClass, qualityId: string): ChordVoicing[] {
  const q = getQuality(qualityId)
  const shapes = getShapeVoicings(instrument.id, root, qualityId)
  if (shapes.length > 0) {
    shapes.sort((a, b) => a.baseFret - b.baseFret)
    return shapes
  }
  return findVoicings(instrument, root, q)
}
