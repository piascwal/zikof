import type { Tone } from '../audio/engine'
import { getQuality } from './chordTypes'
import { pc, type NoteNaming, type PitchClass } from './notes'
import { degreeToSemitones, spelledNames } from './spelling'

interface JamChord {
  /** Degré de la fondamentale : '1', 'b7'... */
  degree: string
  quality: string
  roman: string
}

export interface JamTrack {
  id: string
  label: string
  minor: boolean
  /** Un accord par mesure. */
  bars: JamChord[]
  pattern: string
  bpm: number
  tone: Tone
  /** Gamme qui marche sur toute la grille, pour improviser. */
  solo: string
}

/** « 1:7:I7 » = degré, type d'accord, chiffrage. Le type vide est l'accord majeur. */
function bars(text: string): JamChord[] {
  return text.split(' ').map((item) => {
    const [degree, quality, roman] = item.split(':')
    return { degree, quality: quality || 'maj', roman }
  })
}

// Les identifiants communs avec PROGRESSIONS (theory.ts) servent aux liens depuis la page Théorie.
export const JAM_TRACKS: JamTrack[] = [
  { id: 'rock', label: 'Rock', minor: false, bars: bars('1:5:I b7:5:bVII 4:5:IV 1:5:I'), pattern: 'rock8', bpm: 120, tone: 'crunch', solo: 'minpenta' },
  { id: 'bluesrock', label: 'Blues 12 mesures', minor: false, bars: bars('1:7:I7 1:7:I7 1:7:I7 1:7:I7 4:7:IV7 4:7:IV7 1:7:I7 1:7:I7 5:7:V7 4:7:IV7 1:7:I7 5:7:V7'), pattern: 'shuffle', bpm: 100, tone: 'clean', solo: 'blues' },
  { id: 'rockminor', label: 'Rock mineur', minor: true, bars: bars('1:min:i b6::bVI b3::bIII b7::bVII'), pattern: 'pop', bpm: 105, tone: 'clean', solo: 'minpenta' },
  { id: 'pop', label: 'Pop', minor: false, bars: bars('1::I 5::V 6:min:vi 4::IV'), pattern: 'pop', bpm: 95, tone: 'clean', solo: 'majpenta' },
  { id: 'balladpunk', label: 'Pop-punk', minor: false, bars: bars('6:5:vi 4:5:IV 1:5:I 5:5:V'), pattern: 'rock8', bpm: 150, tone: 'crunch', solo: 'majpenta' },
  { id: 'andalusian', label: 'Andalou', minor: true, bars: bars('1:min:i b7::bVII b6::bVI 5::V'), pattern: 'pop', bpm: 100, tone: 'clean', solo: 'harmonicminor' },
  { id: 'folk', label: 'Folk / Country', minor: false, bars: bars('1::I 4::IV 5::V 1::I'), pattern: 'country', bpm: 100, tone: 'clean', solo: 'majpenta' },
  { id: 'doowop', label: 'Doo-wop', minor: false, bars: bars('1::I 6:min:vi 4::IV 5::V'), pattern: 'ballad', bpm: 80, tone: 'clean', solo: 'majpenta' },
  { id: 'reggae', label: 'Reggae', minor: true, bars: bars('1:min:i 1:min:i 4:min:iv 4:min:iv'), pattern: 'reggae', bpm: 76, tone: 'clean', solo: 'minpenta' },
  { id: 'jazz', label: 'Jazz', minor: false, bars: bars('2:m7:ii7 5:7:V7 1:maj7:Imaj7 1:maj7:Imaj7'), pattern: 'swing', bpm: 110, tone: 'clean', solo: 'ionian' },
  { id: 'waltz', label: 'Valse', minor: false, bars: bars('1::I 6:min:vi 4::IV 5::V'), pattern: 'waltzroll', bpm: 110, tone: 'clean', solo: 'majpenta' },
]

const KEY_DEGREES = {
  major: ['1', '2', '3', '4', '5', '6', '7'],
  minor: ['1', '2', 'b3', '4', '5', 'b6', 'b7'],
}

/** Nom des 12 tonalités, orthographiées pour le mode : Db majeur, mais C# mineur. */
export function keyNames(minor: boolean, naming: NoteNaming): string[] {
  return Array.from({ length: 12 }, (_, r) => spelledNames(r, KEY_DEGREES[minor ? 'minor' : 'major'], naming)[0])
}

/**
 * Les accords du morceau dans une tonalité, un par mesure. Sans `power`, les
 * power chords deviennent des accords complets : au ukulélé ils obligent à
 * jouer tout en haut du manche.
 */
export function trackChords(track: JamTrack, key: PitchClass, naming: NoteNaming, power = true) {
  const context = KEY_DEGREES[track.minor ? 'minor' : 'major']
  const names = spelledNames(key, [...context, ...track.bars.map((b) => b.degree)], naming).slice(context.length)
  return track.bars.map((b, i) => {
    const full = b.roman === b.roman.toLowerCase() ? 'min' : 'maj'
    const quality = b.quality === '5' && !power ? full : b.quality
    return {
      root: pc(key + degreeToSemitones(b.degree)),
      quality,
      roman: b.roman,
      label: names[i] + getQuality(quality).symbol,
    }
  })
}
