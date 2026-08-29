import { pc, type PitchClass } from './notes'
import type { ChordQuality } from './chordTypes'
import type { ChordVoicing, Frets, FretValue } from './chordShapes'
import type { Instrument } from '../instruments/types'

const cache = new Map<string, ChordVoicing[]>()

function detectBarre(frets: Frets): ChordVoicing['barre'] {
  const fretted = frets
    .map((f, i) => ({ f, i }))
    .filter((x): x is { f: number; i: number } => x.f !== 'x' && x.f > 0)
  if (fretted.length < 2) return undefined
  const min = Math.min(...fretted.map((x) => x.f))
  const atMin = fretted.filter((x) => x.f === min)
  if (atMin.length < 2) return undefined
  return { fret: min, from: atMin[0].i, to: atMin[atMin.length - 1].i }
}

function score(frets: Frets): number {
  const fretted = frets.filter((f): f is number => typeof f === 'number' && f > 0)
  const muted = frets.filter((f) => f === 'x').length
  const base = fretted.length ? Math.min(...fretted) : 0
  return muted * 10 + base
}

function searchWindow(
  start: number,
  root: PitchClass,
  quality: ChordQuality,
  tuning: number[],
  numStrings: number,
  minSounding: number,
): Frets[] {
  const allowedPc = new Set(quality.intervals.map((iv) => pc(root + iv)))
  const requiredPc = quality.intervals
    .filter((iv) => !(quality.optional ?? []).includes(iv))
    .map((iv) => pc(root + iv))

  // The open-position window spans one extra fret (0-4) since open strings are
  // routinely combined with notes up to the 4th fret in real chord shapes.
  const span = start === 0 ? 4 : 3

  const options: FretValue[][] = []
  for (let s = 0; s < numStrings; s++) {
    const opts: FretValue[] = ['x', 0]
    const lo = Math.max(1, start)
    for (let f = lo; f <= start + span; f++) opts.push(f)
    options.push(opts)
  }

  const results: Frets[] = []
  const current: FretValue[] = new Array(numStrings).fill('x')

  function recurse(stringIdx: number) {
    if (stringIdx === numStrings) {
      const sounding = current.filter((f) => f !== 'x').length
      if (sounding < minSounding) return
      const pcs = current
        .map((f, i) => (f === 'x' ? null : pc(tuning[i] + (f as number))))
        .filter((p): p is number => p !== null)
      if (!pcs.every((p) => allowedPc.has(p))) return
      const pcSet = new Set(pcs)
      if (!requiredPc.every((p) => pcSet.has(p))) return
      results.push([...current])
      return
    }
    for (const opt of options[stringIdx]) {
      current[stringIdx] = opt
      recurse(stringIdx + 1)
    }
  }
  recurse(0)
  return results
}

export function findVoicings(instrument: Instrument, root: PitchClass, quality: ChordQuality, max = 4): ChordVoicing[] {
  const key = `${instrument.id}-${root}-${quality.id}`
  const cached = cache.get(key)
  if (cached) return cached

  const { tuning, numStrings } = instrument
  const minSounding = numStrings <= 4 ? numStrings : numStrings - 2
  const windowStarts = [0, 2, 4, 6, 8, 10, 12]
  const seen = new Set<string>()
  const all: Frets[] = []
  for (const start of windowStarts) {
    for (const frets of searchWindow(start, root, quality, tuning, numStrings, minSounding)) {
      const sig = frets.join(',')
      if (seen.has(sig)) continue
      seen.add(sig)
      all.push(frets)
    }
  }

  all.sort((a, b) => score(a) - score(b))

  const out: ChordVoicing[] = []
  const seenShape = new Set<string>()
  for (const frets of all) {
    const fretted = frets.filter((f): f is number => typeof f === 'number' && f > 0)
    const maxFret = fretted.length ? Math.max(...fretted) : 0
    const minFret = fretted.length ? Math.min(...fretted) : 0
    const shapeKey = frets.map((f) => (f === 'x' ? 'x' : (f as number) - minFret)).join(',')
    if (seenShape.has(shapeKey)) continue
    seenShape.add(shapeKey)

    out.push({
      id: `gen-${quality.id}-${root}-${out.length}`,
      root,
      quality: quality.id,
      frets,
      baseFret: maxFret <= 4 ? 1 : minFret,
      shapeName: 'Position générée',
      barre: detectBarre(frets),
    })
    if (out.length >= max) break
  }

  cache.set(key, out)
  return out
}
