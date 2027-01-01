import type { Instrument } from './instruments'
import type { FretValue } from './music/chordShapes'
import { chordToneNames } from './music/chords'
import { fretMidi, noteName, pc, type NoteNaming } from './music/notes'
import { degreeLabel, getPositionNotes, getScalePositions } from './music/scales'

/** Suite de notes, séparées par une espace qui ne se replie pas. */
export const spaced = (items: string[]) => items.join('\u2002')

/** Nom des cordes à vide dans la notation choisie, de la première du schéma à la dernière. */
export function stringNames(instrument: Instrument, naming: NoteNaming): string[] {
  return instrument.tuning.map((m) => noteName(pc(m), naming))
}

/** Les 12 fondamentales, nommées comme dans ce type d'accord. */
export function chordRootNames(qualityId: string, naming: NoteNaming): string[] {
  return Array.from({ length: 12 }, (_, i) => chordToneNames(i, qualityId, naming)[0])
}

/** Notes MIDI d'une position, corde par corde ; null = corde muette. */
export function voicingMidis(tuning: number[], frets: FretValue[]): (number | null)[] {
  return frets.map((f, i) => (f === 'x' ? null : fretMidi(tuning, i, f)))
}

/** Rôle de chaque corde dans l'accord. La fondamentale est notée R, pour ne pas la confondre avec l'index (1). */
export function degreePerString(
  tuning: number[],
  frets: FretValue[],
  root: number,
  item: { intervals: number[]; degrees: string[] },
): (string | null)[] {
  return voicingMidis(tuning, frets).map((m) => {
    if (m === null) return null
    const i = item.intervals.findIndex((iv) => pc(root + iv) === pc(m))
    return i < 0 ? null : item.degrees[i] === '1' ? 'R' : item.degrees[i]
  })
}

const FINGERS = ['index', 'majeur', 'annulaire', 'auriculaire']
const listed = (items: number[]) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} et ${items.at(-1)}` : String(items[0]))

/**
 * La pose d'un accord, doigt par doigt et en toutes lettres. Les cordes sont
 * numérotées comme dans les méthodes : 1 = la plus aiguë.
 */
export function placement({ frets, fingers }: { frets: FretValue[]; fingers?: (number | null)[] }): { finger: number | null; text: string }[] {
  const number = (i: number) => frets.length - i
  const lines: { finger: number | null; text: string }[] = []
  for (let finger = 1; finger <= 4; finger++) {
    const strings = frets.flatMap((_, i) => (fingers?.[i] === finger ? [i] : []))
    if (strings.length === 0) continue
    const name = FINGERS[finger - 1]
    const where = strings.length > 1 ? `en barré, cordes ${number(strings[0])} à ${number(strings.at(-1)!)}` : `corde ${number(strings[0])}`
    lines.push({ finger, text: `${name[0].toUpperCase()}${name.slice(1)} : ${where}, case ${frets[strings[0]]}` })
  }
  const muted = frets.flatMap((f, i) => (f === 'x' ? [number(i)] : []))
  if (muted.length > 0) lines.push({ finger: null, text: `Ne joue pas ${muted.length > 1 ? 'les cordes' : 'la corde'} ${listed(muted)}` })
  return lines
}

export interface ScaleBox {
  startFret: number
  endFret: number
  notes: { stringIndex: number; fret: number; label: string; isRoot: boolean }[]
}

/** Une position de gamme prête à afficher sur le manche, notes marquées de leur degré. */
export function scaleBox(instrument: Instrument, root: number, modeId: string, position: number): ScaleBox {
  const window = getScalePositions(root, instrument, modeId)[position]
  const notes = getPositionNotes(instrument, root, modeId, window).map((n) => ({
    stringIndex: n.stringIndex,
    fret: n.fret,
    label: n.isRoot ? 'R' : degreeLabel(root, n.pitchClass, modeId),
    isRoot: n.isRoot,
  }))
  return { startFret: window.startFret, endFret: window.endFret, notes }
}
