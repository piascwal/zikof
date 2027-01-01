import { pc, type NoteNaming, type PitchClass } from './notes'
import { degreeToSemitones, spelledNames } from './spelling'
import type { Instrument } from '../instruments/types'

export interface ScaleMode {
  id: string
  label: string
  shortLabel: string
  /** '1', 'b3', '#4'... They drive both the intervals and the note names. */
  degrees: string[]
  intervals: number[]
  family: 'mode' | 'pentatonic' | 'other'
}

function mode(id: string, label: string, shortLabel: string, degrees: string, family: ScaleMode['family']): ScaleMode {
  const list = degrees.split(' ')
  return { id, label, shortLabel, degrees: list, intervals: list.map(degreeToSemitones), family }
}

export const SCALE_MODES: ScaleMode[] = [
  mode('ionian', 'Ionien (majeur)', 'Ionien', '1 2 3 4 5 6 7', 'mode'),
  mode('dorian', 'Dorien', 'Dorien', '1 2 b3 4 5 6 b7', 'mode'),
  mode('phrygian', 'Phrygien', 'Phrygien', '1 b2 b3 4 5 b6 b7', 'mode'),
  mode('lydian', 'Lydien', 'Lydien', '1 2 3 #4 5 6 7', 'mode'),
  mode('mixolydian', 'Mixolydien', 'Mixolydien', '1 2 3 4 5 6 b7', 'mode'),
  mode('aeolian', 'Éolien (mineur naturel)', 'Éolien', '1 2 b3 4 5 b6 b7', 'mode'),
  mode('locrian', 'Locrien', 'Locrien', '1 b2 b3 4 b5 b6 b7', 'mode'),
  mode('majpenta', 'Pentatonique majeure', 'Penta. maj.', '1 2 3 5 6', 'pentatonic'),
  mode('minpenta', 'Pentatonique mineure', 'Penta. min.', '1 b3 4 5 b7', 'pentatonic'),
  mode('blues', 'Blues', 'Blues', '1 b3 4 b5 5 b7', 'other'),
  mode('harmonicminor', 'Mineure harmonique', 'Harm. min.', '1 2 b3 4 5 b6 7', 'other'),
  mode('melodicminor', 'Mineure mélodique', 'Mél. min.', '1 2 b3 4 5 6 7', 'other'),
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

const DEGREE_NAMES = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7']

/** Degree of a note. With a mode, uses its own spelling (#4 in Lydian rather than b5). */
export function degreeLabel(root: PitchClass, notePc: PitchClass, modeId?: string): string {
  const semitones = pc(notePc - root)
  if (modeId) {
    const { intervals, degrees } = getMode(modeId)
    const index = intervals.indexOf(semitones)
    if (index >= 0) return degrees[index]
  }
  return DEGREE_NAMES[semitones]
}

/** Correctly spelled scale: F major contains Bb, not A#. */
export function scaleToneNames(root: PitchClass, modeId: string, naming: NoteNaming = 'letters'): string[] {
  return spelledNames(root, getMode(modeId).degrees, naming)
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

export interface ScalePosition {
  label: string
  startFret: number
  endFret: number
}

interface Anchor {
  form: string
  naturalRoot: PitchClass
}

const GUITAR_ANCHORS: Anchor[] = [
  { form: 'Do', naturalRoot: 0 },
  { form: 'La', naturalRoot: 9 },
  { form: 'Sol', naturalRoot: 7 },
  { form: 'Mi', naturalRoot: 4 },
  { form: 'Ré', naturalRoot: 2 },
]

const UKULELE_ANCHORS: Anchor[] = [
  { form: 'Do', naturalRoot: 0 },
  { form: 'La', naturalRoot: 9 },
  { form: 'Sol', naturalRoot: 7 },
  { form: 'Fa', naturalRoot: 5 },
  { form: 'Ré', naturalRoot: 2 },
]

function isComplete(instrument: Instrument, root: PitchClass, modeId: string, position: ScalePosition): boolean {
  const played = getPositionNotes(instrument, root, modeId, position).map((n) => instrument.tuning[n.stringIndex] + n.fret)
  const tones = new Set(getMode(modeId).intervals.map((iv) => pc(root + iv)))
  for (let midi = played[0]; midi < played[played.length - 1]; midi++) {
    if (tones.has(pc(midi)) && !played.includes(midi)) return false
  }
  return true
}

/** The classic "boxes": two notes per string, one box starting on each degree. */
function getPentatonicBoxes(instrument: Instrument, root: PitchClass, modeId: string): ScalePosition[] {
  // The blues scale is the minor pentatonic plus a passing note: same boxes.
  const intervals = getMode(modeId === 'blues' ? 'minpenta' : modeId).intervals
  const tones = new Set(intervals.map((iv) => pc(root + iv)))

  const boxes = intervals.map((iv) => {
    let midi = instrument.tuning[0] + pc(root + iv - instrument.tuning[0])
    const frets: number[] = []
    for (const open of instrument.tuning) {
      for (let n = 0; n < 2; n++) {
        frets.push(midi - open)
        do midi++
        while (!tones.has(pc(midi)))
      }
    }
    const lowest = Math.min(...frets)
    const shift = lowest < 0 ? 12 : 0
    return { startFret: lowest + shift, endFret: Math.max(...frets) + shift }
  })
  boxes.sort((a, b) => a.startFret - b.startFret)
  return boxes.map((box, i) => {
    const position = { label: `Position ${i + 1}`, ...box }
    // Some four-fret boxes leave out a blue note: one more fret always brings it back.
    return isComplete(instrument, root, modeId, position) ? position : { ...position, endFret: box.endFret + 1 }
  })
}

/** Five positions covering the neck, from the nut upwards. */
export function getScalePositions(root: PitchClass, instrument?: Instrument, modeId?: string): ScalePosition[] {
  const ukulele = instrument?.id === 'ukulele'
  if (instrument && modeId && !ukulele && getMode(modeId).intervals.length < 7) {
    return getPentatonicBoxes(instrument, root, modeId)
  }
  return (ukulele ? UKULELE_ANCHORS : GUITAR_ANCHORS)
    .map(({ form, naturalRoot }) => {
      const shift = pc(root - naturalRoot)
      const startFret = ukulele ? shift : Math.max(0, shift - 1)
      return { label: `Position (forme ${form})`, startFret, endFret: startFret + 4 }
    })
    .sort((a, b) => a.startFret - b.startFret)
}

/** Notes of one position, each pitch kept once: on the next string rather than stretched on the same one. */
export function getPositionNotes(
  instrument: Instrument,
  root: PitchClass,
  modeId: string,
  position: ScalePosition,
): ScaleNote[] {
  const { tuning } = instrument
  return getScaleNotes(instrument, root, modeId, position.endFret).filter((n) => {
    if (n.fret < position.startFret) return false
    const next = tuning[n.stringIndex + 1]
    if (next === undefined || next < tuning[n.stringIndex]) return true // re-entrant ukulele string
    return tuning[n.stringIndex] + n.fret - next < position.startFret
  })
}
