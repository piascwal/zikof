import { chordLabel } from './music/chords'
import { noteName, type NoteNaming } from './music/notes'
import { getMode, scaleToneNames } from './music/scales'
import { PROGRESSIONS } from './music/theory'

export interface SetlistItem {
  id: string
  to: string
  title: string
  detail: string
  /** Réglages à préparer sur l'écran visé. */
  prepare: Record<string, unknown>
}

const SCALES: [number, string][] = [[9, 'minpenta'], [4, 'minpenta'], [7, 'majpenta'], [9, 'blues'], [0, 'ionian'], [4, 'aeolian'], [2, 'dorian']]
const CHORDS: [number, string][] = [[4, 'm7'], [0, 'maj7'], [9, '7'], [2, 'sus4'], [5, 'maj'], [11, 'min'], [0, 'add9'], [7, '6'], [9, 'sus2']]
const KEYS = [7, 0, 2, 9]

/** Jour local, en nombre de jours : change à minuit chez l'utilisateur. */
export function today(): number {
  const d = new Date()
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000)
}

/** Séance du jour : accorder, échauffer, un accord, un morceau. Tourne chaque jour. */
export function setlistFor(day: number, naming: NoteNaming): SetlistItem[] {
  const [scaleRoot, scaleId] = SCALES[day % SCALES.length]
  const [chordRoot, chordId] = CHORDS[day % CHORDS.length]
  const progression = PROGRESSIONS[day % PROGRESSIONS.length]
  const key = KEYS[day % KEYS.length]
  return [
    { id: 'tune', to: '/accordeur', title: "S'accorder", detail: 'Au micro ou à l\'oreille', prepare: {} },
    {
      id: 'scale',
      to: '/gammes',
      title: `${scaleToneNames(scaleRoot, scaleId, naming)[0]} ${getMode(scaleId).label.toLowerCase()}`,
      detail: 'Échauffement, aller-retour lent sur une position',
      prepare: { 'scale-root': scaleRoot, 'scale-mode': scaleId, 'scale-view': 'degrees', 'scale-position': 0 },
    },
    {
      id: 'chord',
      to: '/accords',
      title: `Accord ${chordLabel(chordRoot, chordId, naming)}`,
      detail: 'Trouve deux positions différentes',
      prepare: { 'chord-root': chordRoot, 'chord-quality': chordId },
    },
    {
      id: 'jam',
      to: '/jam',
      title: `Jam ${progression.style} en ${noteName(key, naming)}`,
      detail: `${progression.roman}, en boucle`,
      prepare: { 'jam-root': key, 'jam-progression': progression.id },
    },
  ]
}
