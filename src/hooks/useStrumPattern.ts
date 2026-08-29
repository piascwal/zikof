import { useEffect, useRef, useState } from 'react'
import { BeatScheduler } from '../lib/audio/metronome'
import { getAudioContext, pluckNote } from '../lib/audio/engine'
import { fretMidi } from '../lib/music/notes'
import type { RhythmPattern } from '../lib/music/rhythms'

function strum(midis: number[], time: number, down: boolean) {
  const ordered = down ? midis : [...midis].reverse()
  ordered.forEach((m, i) => {
    pluckNote(m, time + i * 0.014, 0.55, down ? 0.55 : 0.4)
  })
}

export function useStrumPattern(
  bpm: number,
  pattern: RhythmPattern,
  chordFrets: (number | 'x')[],
  tuning: number[],
) {
  const engineRef = useRef<BeatScheduler | null>(null)
  if (engineRef.current === null) {
    engineRef.current = new BeatScheduler()
    engineRef.current.subdivision = 2
  }
  const engine = engineRef.current

  const [playing, setPlaying] = useState(false)
  const [currentStep, setCurrentStep] = useState(-1)

  useEffect(() => {
    engine.onStep = (step, time) => {
      const s = pattern.steps[step]
      if (s !== '-') {
        const midis = chordFrets
          .map((f, i) => (f === 'x' ? null : fretMidi(tuning, i, f as number)))
          .filter((m): m is number => m !== null)
        strum(midis, time, s === 'D')
      }
      const ac = getAudioContext()
      const delay = Math.max(0, (time - ac.currentTime) * 1000)
      window.setTimeout(() => setCurrentStep(step), delay)
    }
  }, [engine, pattern, chordFrets, tuning])

  useEffect(() => {
    engine.bpm = bpm
  }, [engine, bpm])

  useEffect(() => {
    engine.totalSteps = pattern.steps.length
  }, [engine, pattern])

  useEffect(() => () => engine.stop(), [engine])

  const start = () => {
    engine.start()
    setPlaying(true)
  }
  const stop = () => {
    engine.stop()
    setPlaying(false)
    setCurrentStep(-1)
  }
  const toggle = () => (playing ? stop() : start())

  return { playing, currentStep, toggle }
}
