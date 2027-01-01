import type { Instrument } from './instruments'
import type { FretValue } from './music/chordShapes'
import { chordToneNames } from './music/chords'
import { fretMidi, noteName, pc, type NoteNaming } from './music/notes'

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
