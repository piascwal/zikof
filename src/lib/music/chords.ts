import { noteName, pc, type PitchClass } from './notes'
import { CHORD_QUALITIES, getQuality } from './chordTypes'
import { getShapeVoicings, type ChordVoicing } from './chordShapes'
import { findVoicings } from './voicingSearch'

export { CHORD_QUALITIES }
export type { ChordVoicing }

export function chordLabel(root: PitchClass, qualityId: string, preferFlat = false): string {
  const q = getQuality(qualityId)
  return `${noteName(root, preferFlat)}${q.symbol}`
}

export function chordToneNames(root: PitchClass, qualityId: string, preferFlat = false): string[] {
  const q = getQuality(qualityId)
  return q.intervals.map((iv) => noteName(pc(root + iv), preferFlat))
}

export function getVoicings(root: PitchClass, qualityId: string): ChordVoicing[] {
  const q = getQuality(qualityId)
  const shapes = getShapeVoicings(root, qualityId)
  if (shapes.length > 0) {
    shapes.sort((a, b) => a.baseFret - b.baseFret)
    return shapes
  }
  return findVoicings(root, q)
}
