import { useMemo } from 'react'
import type { FretboardNote } from '../components/fretboard/Fretboard'
import { useAppSettings } from '../context/AppSettings'
import { pluckNote } from '../lib/audio/engine'
import { fretMidi } from '../lib/music/notes'
import { useSequencer } from './useSequencer'

/** Joue des notes du manche en aller-retour, du grave à l'aigu, chaque hauteur une seule fois. */
export function useScaleRun(notes: FretboardNote[], bpm: number) {
  const { instrument } = useAppSettings()
  const run = useMemo(() => {
    const byPitch = new Map<number, FretboardNote>()
    for (const n of notes) {
      const m = fretMidi(instrument.tuning, n.stringIndex, n.fret)
      if (!byPitch.has(m)) byPitch.set(m, n)
    }
    const up = [...byPitch].sort(([a], [b]) => a - b).map(([midi, note]) => ({ midi, note }))
    return [...up, ...up.slice(1, -1).reverse()]
  }, [notes, instrument])

  const { playing, step, stop, toggle } = useSequencer({
    bpm,
    totalSteps: run.length,
    subdivision: 2,
    onStep: (s, time) => {
      const n = run[s]
      if (n) pluckNote(n.midi, time, 0.6, 0.75)
    },
  })
  const active = playing ? run[step]?.note : undefined
  return { playing, stop, toggle, activeKey: active && `${active.stringIndex}-${active.fret}` }
}
