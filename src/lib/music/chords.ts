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

  // Hand-authored CAGED-style shapes cover the classic, idiomatic positions,
  // but a transposed shape can land on an awkward high position for some
  // roots while the well-known "easy" voicing exists elsewhere on the neck —
  // e.g. the open-ish Em on ukulele isn't reachable from either hand-authored
  // family. The generic search fills those gaps, so both sources are always
  // combined rather than one short-circuiting the other.
  const shapes = getShapeVoicings(instrument.id, root, qualityId)
  const generic = findVoicings(instrument, root, q, 4)

  const seen = new Set<string>()
  const combined: ChordVoicing[] = []
  for (const v of [...shapes, ...generic]) {
    const key = v.frets.join(',')
    if (seen.has(key)) continue
    seen.add(key)
    combined.push(v)
  }

  combined.sort((a, b) => a.baseFret - b.baseFret)
  return combined
}
