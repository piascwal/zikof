import { pc, type PitchClass } from './notes'
import { spellsChord, type ChordQuality } from './chordTypes'
import type { Frets, FretValue } from './chordShapes'
import type { Instrument } from '../instruments/types'
import { findFingering, MAX_STRETCH } from './fingering'

const HIGHEST_START = 10

/** Strings left silent must sit outside the chord: a strum can't skip a middle string. */
function hasInnerMute(frets: Frets): boolean {
  const first = frets.findIndex((f) => f !== 'x')
  const last = frets.findLastIndex((f) => f !== 'x')
  return frets.slice(first, last).includes('x')
}

/**
 * Exhaustive search for playable voicings: the chord is fully spelled, with no foreign
 * note, one hand can hold it, and on guitar the root in the bass.
 */
export function searchVoicings(instrument: Instrument, root: PitchClass, quality: ChordQuality): Frets[] {
  const { tuning, numStrings } = instrument
  const tones = new Set(quality.intervals.map((iv) => pc(root + iv)))
  const rootInBass = instrument.id === 'guitar'
  const minSounding = Math.min(4, numStrings)

  const found = new Map<string, Frets>()
  for (let start = 1; start <= HIGHEST_START; start++) {
    const options = tuning.map((open) => {
      const opts: FretValue[] = ['x']
      // Open strings only mix with the first frets; higher up they make unusable shapes.
      if (start === 1 && tones.has(pc(open))) opts.push(0)
      for (let f = start; f <= start + MAX_STRETCH; f++) if (tones.has(pc(open + f))) opts.push(f)
      return opts
    })

    const current: Frets = []
    const visit = (s: number) => {
      if (s < numStrings) {
        for (const option of options[s]) {
          current[s] = option
          visit(s + 1)
        }
        return
      }
      const pitches = current.flatMap((f, i) => (f === 'x' ? [] : [tuning[i] + f]))
      if (pitches.length < minSounding || hasInnerMute(current)) return
      if (rootInBass && pc(Math.min(...pitches)) !== pc(root)) return
      if (!spellsChord(quality, new Set(pitches.map((m) => pc(m - root))), numStrings)) return
      const key = current.join(',')
      if (!found.has(key) && findFingering(current)) found.set(key, [...current])
    }
    visit(0)
  }
  return [...found.values()]
}
