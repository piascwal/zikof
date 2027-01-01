import type { Instrument } from './instruments'
import type { FretValue } from './music/chordShapes'
import { fretMidi, intervalLabel, noteName, pc, type NoteNaming } from './music/notes'

/** Suite de notes, séparées par une espace qui ne se replie pas. */
export const spaced = (items: string[]) => items.join('\u2002')

/** Nom des cordes à vide dans la notation choisie, de la première du schéma à la dernière. */
export function stringNames(instrument: Instrument, naming: NoteNaming): string[] {
  return instrument.tuning.map((m) => noteName(pc(m), naming))
}

/** Notes MIDI d'une position, corde par corde ; null = corde muette. */
export function voicingMidis(tuning: number[], frets: FretValue[]): (number | null)[] {
  return frets.map((f, i) => (f === 'x' ? null : fretMidi(tuning, i, f)))
}

/** Degrés d'un accord ou d'une gamme (R, b3, 5…). */
export function degreesOf(item: { intervals: number[]; degrees?: string[] }): string[] {
  return item.degrees ?? item.intervals.map((iv) => intervalLabel(iv))
}

/** Rôle de chaque corde dans l'accord, pour l'écrire dans les pastilles. */
export function degreePerString(
  tuning: number[],
  frets: FretValue[],
  root: number,
  item: { intervals: number[]; degrees?: string[] },
): (string | null)[] {
  const degrees = degreesOf(item)
  return voicingMidis(tuning, frets).map((m) => {
    if (m === null) return null
    const i = item.intervals.findIndex((iv) => pc(root + iv) === pc(m))
    return i < 0 ? null : degrees[i]
  })
}
