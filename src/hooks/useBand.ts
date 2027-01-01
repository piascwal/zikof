import { useEffect, useMemo, useState } from 'react'
import { useAppSettings } from '../context/AppSettings'
import { playBandStep, type BandMix } from '../lib/audio/band'
import { setTone, type Tone } from '../lib/audio/engine'
import { voicingMidis } from '../lib/labels'
import { getVoicings } from '../lib/music/chords'
import { getQuality } from '../lib/music/chordTypes'
import { RHYTHM_PATTERNS } from '../lib/music/rhythms'
import { useSequencer } from './useSequencer'

export interface SongChord {
  root: number
  quality: string
}

/** Un groupe qui joue une grille en boucle, un accord par mesure, après une mesure de décompte. */
export function useBand({ chords, patternId, bpm, mix, tone }: { chords: SongChord[]; patternId: string; bpm: number; mix: BandMix; tone: Tone }) {
  const { instrument, tone: appTone } = useAppSettings()
  const [strumKey, setStrumKey] = useState(0)
  const pattern = RHYTHM_PATTERNS.find((p) => p.id === patternId) ?? RHYTHM_PATTERNS[0]
  const perBar = pattern.steps.length

  const bars = useMemo(
    () =>
      chords.map(({ root, quality }) => {
        const voicing = getVoicings(instrument, root, quality)[0]
        return { root, voicing, intervals: getQuality(quality).intervals, strings: voicing ? voicingMidis(instrument.tuning, voicing.frets) : [] }
      }),
    [chords, instrument],
  )

  const { playing, step, toggle, stop } = useSequencer({
    bpm,
    totalSteps: bars.length * perBar,
    subdivision: 2,
    swing: pattern.swing,
    leadIn: perBar,
    onStep: (s, time) => {
      if (playBandStep(bars, pattern, mix, bpm, s, time)) setStrumKey((k) => k + 1)
    },
  })

  // Le morceau impose son timbre tant qu'il joue, puis rend la main aux réglages.
  useEffect(() => {
    if (!playing) return
    setTone(tone)
    return () => setTone(appTone)
  }, [playing, tone, appTone])

  return {
    playing,
    toggle,
    stop,
    strumKey,
    pattern,
    bars,
    /** Mesure en cours, null à l'arrêt ou pendant le décompte. */
    barIndex: playing && step >= 0 ? Math.floor(step / perBar) : null,
    /** Croche dans la mesure, -1 à l'arrêt ou pendant le décompte. */
    stepInBar: playing && step >= 0 ? step % perBar : -1,
    /** 1, 2, 3, 4 pendant le décompte. */
    count: playing && step < 0 ? Math.max(1, Math.floor((step + perBar) / 2) + 1) : null,
  }
}
