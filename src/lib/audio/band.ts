import { pc } from '../music/notes'
import type { RhythmPattern } from '../music/rhythms'
import { playBass, playClick, playDrum, strum } from './engine'

/** Un signe par croche. X = appuyé, x = léger, . = silence. */
interface Groove {
  kick: string
  snare: string
  /** Cymbale continue : charley, ou ride pour le swing. */
  cymbal: string
  cymbalKind?: 'hat' | 'ride'
  snareKind?: 'snare' | 'rim'
  /** R fondamentale, 3 tierce, 5 quinte, 6 sixte (septième en mineur), . note tenue. */
  bass: string
  /** Relance de caisse claire en fin de grille, cymbale au début. */
  fill?: boolean
}

const STRAIGHT: Groove = { kick: 'X..xX...', snare: '..X...X.', cymbal: 'XxXxXxXx', bass: 'R..RR...', fill: true }

/** Accompagnement de chaque rythmique de main droite. */
export const GROOVES: Record<string, Groove> = {
  quarters: { ...STRAIGHT, kick: 'X...X...', bass: 'R...R...' },
  downup: STRAIGHT,
  rock8: { ...STRAIGHT, kick: 'X..XX...', bass: 'RRRRRRRR' },
  pop: STRAIGHT,
  ballad: { kick: 'X....x..', snare: '....X...', cymbal: 'X.x.X.x.', bass: 'R....5..' },
  country: { kick: 'X...X...', snare: '..x...x.', snareKind: 'rim', cymbal: 'xxXxxxXx', bass: 'R...5...' },
  shuffle: { kick: 'X...X...', snare: '..X...X.', cymbal: 'XxXxXxXx', bass: 'R.3.5.6.', fill: true },
  swing: { kick: 'x...x...', snare: '........', cymbal: 'X.XxX.Xx', cymbalKind: 'ride', bass: 'R.3.5.6.' },
  reggae: { kick: '....X...', snare: '....x...', snareKind: 'rim', cymbal: 'X.xxX.xx', bass: 'R.R..5..' },
  waltz: { kick: 'X.....', snare: '..x.x.', snareKind: 'rim', cymbal: 'X.x.x.', bass: 'R.....' },
  waltzroll: { kick: 'X.....', snare: '..x.x.', snareKind: 'rim', cymbal: 'X.xxxx', bass: 'R...5.' },
}

/** Note de basse, dans l'octave la plus grave de l'instrument (mi0 à mi bémol1). */
export function bassNote(token: string, root: number, intervals: number[]): number {
  const fifth = intervals.find((iv) => iv >= 6 && iv <= 8) ?? 7
  const third = intervals.find((iv) => iv === 3 || iv === 4) ?? fifth
  const sixth = third === 3 ? 10 : 9
  const offset = { R: 0, '3': third, '5': fifth, '6': sixth }[token] ?? 0
  return 28 + pc(root - 4) + offset
}

export interface BandBar {
  root: number
  intervals: number[]
  /** Note de chaque corde de l'accord, null si muette. */
  strings: (number | null)[]
}

export interface BandMix {
  drums: boolean
  bass: boolean
  guitar: boolean
}

/** Joue une croche du groupe. Un pas négatif appartient au décompte. Renvoie vrai si la guitare a gratté. */
export function playBandStep(bars: BandBar[], pattern: RhythmPattern, mix: BandMix, bpm: number, step: number, time: number): boolean {
  const perBar = pattern.steps.length
  if (step < 0) {
    if (step % 2 === 0) playClick(time, step === -perBar ? 'accent' : 'beat')
    return false
  }
  const s = step % perBar
  const barIndex = Math.floor(step / perBar)
  const bar = bars[barIndex]
  if (!bar) return false
  const groove = GROOVES[pattern.id] ?? STRAIGHT

  if (mix.drums) {
    const hit = (line: string, drum: Parameters<typeof playDrum>[0]) => {
      if (line[s] !== '.') playDrum(drum, time, line[s] === 'X' ? 1 : 0.55)
    }
    const filling = groove.fill && bars.length > 1 && barIndex === bars.length - 1 && s >= perBar - 3
    hit(groove.kick, 'kick')
    if (filling) playDrum('snare', time, 0.6 + 0.2 * (s - perBar + 3))
    else {
      hit(groove.snare, groove.snareKind ?? 'snare')
      hit(groove.cymbal, groove.cymbalKind ?? 'hat')
    }
    if (groove.fill && bars.length > 1 && step === 0) playDrum('crash', time)
  }

  if (mix.bass && groove.bass[s] !== '.') {
    const rest = groove.bass.slice(s + 1)
    const held = rest.search(/[^.]/)
    const eighths = (held < 0 ? rest.length : held) + 1
    playBass(bassNote(groove.bass[s], bar.root, bar.intervals), time, (eighths * 30) / bpm - 0.03)
  }

  const stroke = pattern.steps[s]
  if (!mix.guitar || stroke === '-') return false
  strum(bar.strings, time, stroke === 'D', s % 2 === 0)
  return true
}
