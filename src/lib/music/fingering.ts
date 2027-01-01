import type { Barre, Frets } from './chordShapes'

/** Widest stretch allowed between the lowest and highest fretted notes (4 frets in total). */
export const MAX_STRETCH = 3

export interface Fingering {
  /** 1 = index ... 4 = little finger, null for an open or muted string. */
  fingers: (number | null)[]
  fingerCount: number
  barre?: Barre
}

interface Press {
  fret: number
  strings: number[]
}

/**
 * Works out how one hand can hold a shape, or returns null if it can't.
 * Two kinds of barre are considered: the index across the lowest fret, and a
 * finger flattened over neighbouring top strings (as in x32333).
 */
export function findFingering(frets: Frets): Fingering | null {
  const fretted = frets.flatMap((fret, string) => (fret !== 'x' && fret > 0 ? [{ fret, string }] : []))
  if (fretted.length === 0) return { fingers: frets.map(() => null), fingerCount: 0 }

  const min = Math.min(...fretted.map((n) => n.fret))
  const max = Math.max(...fretted.map((n) => n.fret))
  if (max - min > MAX_STRETCH) return null

  let presses: Press[] = fretted.map((n) => ({ fret: n.fret, strings: [n.string] }))
  let barre: Barre | undefined

  const collapse = (strings: number[], fret: number) => {
    presses = [...presses.filter((p) => !strings.includes(p.strings[0])), { fret, strings }]
    barre ??= { fret, from: strings[0], to: strings[strings.length - 1] }
  }

  // Index barre: would silence any open string above its starting point.
  const atMin = fretted.filter((n) => n.fret === min).map((n) => n.string)
  const canBarreMin = atMin.length >= 2 && !frets.slice(atMin[0]).includes(0)
  const adjacent = atMin[atMin.length - 1] - atMin[0] === atMin.length - 1
  if (canBarreMin && (fretted.length > 4 || (adjacent && !frets.includes(0)))) collapse(atMin, min)

  // Top-string barre, only when fingers run out.
  if (presses.length > 4) {
    const top = fretted[fretted.length - 1]
    const group: number[] = []
    for (let s = top.string; s >= 0 && frets[s] === top.fret; s--) group.unshift(s)
    const ringsAbove = frets.slice(top.string + 1).some((f) => f !== 'x')
    if (top.fret > min && group.length >= 2 && !ringsAbove) collapse(group, top.fret)
  }
  if (presses.length > 4) return null

  presses.sort((a, b) => a.fret - b.fret || a.strings[0] - b.strings[0])
  const fingers: (number | null)[] = frets.map(() => null)

  // Two fingers side by side at fret 2 among open strings (Em, A7): middle and ring, the
  // index staying free for the next chord. Power chords keep the index, which mutes the rest.
  const last = fretted[fretted.length - 1].string
  if (presses.length === 2 && min === 2 && max === 2 && frets.slice(last + 1).includes(0)) {
    presses.forEach((press, i) => (fingers[press.strings[0]] = i + 2))
    return { fingers, fingerCount: 2, barre }
  }

  let previous = 0
  presses.forEach((press, i) => {
    const remaining = presses.length - 1 - i
    // One finger per fret when there is room, otherwise the next free finger.
    const natural = Math.min(press.fret - min + 1, 4 - remaining)
    let finger = Math.max(previous + 1, natural)
    if (presses.length === 1 && press.strings.length === 1 && press.fret <= 3) finger = press.fret
    press.strings.forEach((s) => (fingers[s] = finger))
    previous = finger
  })

  return { fingers, fingerCount: presses.length, barre }
}
