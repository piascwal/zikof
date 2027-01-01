import { pc, type NoteNaming, type PitchClass } from './notes'
import { CHORD_QUALITIES, getQuality, type ChordQuality } from './chordTypes'
import { getShapes, type ChordVoicing, type Frets } from './chordShapes'
import { findFingering, type Fingering } from './fingering'
import { spelledNames } from './spelling'
import { searchVoicings } from './voicingSearch'
import type { Instrument } from '../instruments/types'

export { CHORD_QUALITIES }
export type { ChordVoicing }

export function chordLabel(root: PitchClass, qualityId: string, naming: NoteNaming = 'letters'): string {
  return chordToneNames(root, qualityId, naming)[0] + getQuality(qualityId).symbol
}

/** Correctly spelled chord tones: Cm is C – Eb – G, not C – D# – G. */
export function chordToneNames(root: PitchClass, qualityId: string, naming: NoteNaming = 'letters'): string[] {
  return spelledNames(root, getQuality(qualityId).degrees, naming)
}

const MAX_VOICINGS = 7
const MIN_VOICINGS = 3
const HIGHEST_FRET = 15

interface Candidate {
  frets: Frets
  shapeName: string
  fingering: Fingering
  /** Lowest fretted note, 0 as soon as an open string rings. */
  position: number
  cost: number
}

function toCandidate(instrument: Instrument, root: PitchClass, quality: ChordQuality, frets: Frets, shapeName: string): Candidate | null {
  const sounding = frets.filter((f): f is number => f !== 'x')
  if (Math.max(...sounding) > HIGHEST_FRET) return null
  const fingering = findFingering(frets)
  if (!fingering) return null

  const fretted = sounding.filter((f) => f > 0)
  const lowest = fretted.length ? Math.min(...fretted) : 0
  const stretch = fretted.length ? Math.max(...fretted) - lowest : 0
  const present = new Set(frets.flatMap((f, i) => (f === 'x' ? [] : [pc(instrument.tuning[i] + f)])))
  const missing = quality.intervals.filter((iv) => !present.has(pc(root + iv))).length
  const rootless = !present.has(pc(root))
  return {
    frets,
    shapeName: rootless ? 'Sans fondamentale' : shapeName,
    fingering,
    position: sounding.includes(0) ? 0 : lowest,
    cost:
      fingering.fingerCount +
      stretch +
      lowest * 0.2 +
      missing * 2 +
      (frets.length - sounding.length) * 0.5 +
      (fingering.barre ? 1 : 0),
  }
}

/** True when one voicing is just the other with some strings left out. */
function isSubset(a: Frets, b: Frets): boolean {
  const covers = (big: Frets, small: Frets) => small.every((f, i) => f === 'x' || f === big[i])
  return covers(a, b) || covers(b, a)
}

const cache = new Map<string, ChordVoicing[]>()

/**
 * Voicings of a chord from the nut upwards. Shapes from the library come first;
 * the search only completes chords for which the library has too few.
 */
export function getVoicings(instrument: Instrument, root: PitchClass, qualityId: string): ChordVoicing[] {
  const key = `${instrument.id}-${root}-${qualityId}`
  const cached = cache.get(key)
  if (cached) return cached

  const quality = getQuality(qualityId)
  const candidate = (frets: Frets, name: string) => toCandidate(instrument, root, quality, frets, name)
  const byCost = (a: Candidate, b: Candidate) => a.cost - b.cost
  const isCandidate = (c: Candidate | null): c is Candidate => c !== null

  const picked: Candidate[] = []
  const library = getShapes(instrument.id, root, qualityId)
    .map((s) => candidate(s.frets, s.family))
    .filter(isCandidate)
    .sort(byCost)
  for (const c of library) {
    if (picked.length < MAX_VOICINGS && !picked.some((p) => isSubset(p.frets, c.frets))) picked.push(c)
  }

  if (picked.length < MIN_VOICINGS) {
    const searched = searchVoicings(instrument, root, quality)
      .map((frets) => candidate(frets, 'Autre position'))
      .filter(isCandidate)
      .sort(byCost)
    for (const c of searched) {
      if (picked.length >= MIN_VOICINGS) break
      if (picked.every((p) => Math.abs(p.position - c.position) >= 2 && !isSubset(p.frets, c.frets))) picked.push(c)
    }
  }

  picked.sort((a, b) => a.position - b.position || a.cost - b.cost)
  const voicings = picked.map(({ frets, shapeName, fingering }): ChordVoicing => {
    const fretted = frets.filter((f): f is number => f !== 'x' && f > 0)
    return {
      id: `${key}-${frets.join('.')}`,
      root,
      quality: qualityId,
      frets,
      baseFret: Math.max(0, ...fretted) <= 4 ? 1 : Math.min(...fretted),
      shapeName,
      barre: fingering.barre,
      fingers: fingering.fingers,
    }
  })
  cache.set(key, voicings)
  return voicings
}
