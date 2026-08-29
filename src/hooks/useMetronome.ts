import { useEffect, useRef, useState } from 'react'
import { BeatScheduler } from '../lib/audio/metronome'
import { getAudioContext, playClick } from '../lib/audio/engine'

export function useMetronome(bpm: number, beatsPerMeasure: number) {
  const engineRef = useRef<BeatScheduler | null>(null)
  if (engineRef.current === null) {
    engineRef.current = new BeatScheduler()
  }
  const engine = engineRef.current

  const [playing, setPlaying] = useState(false)
  const [currentBeat, setCurrentBeat] = useState(-1)

  useEffect(() => {
    engine.onStep = (step, time) => {
      playClick(time, step === 0)
      const ac = getAudioContext()
      const delay = Math.max(0, (time - ac.currentTime) * 1000)
      window.setTimeout(() => setCurrentBeat(step), delay)
    }
    return () => {
      engine.stop()
    }
  }, [engine])

  useEffect(() => {
    engine.bpm = bpm
  }, [engine, bpm])

  useEffect(() => {
    engine.totalSteps = beatsPerMeasure
  }, [engine, beatsPerMeasure])

  const start = () => {
    engine.start()
    setPlaying(true)
  }
  const stop = () => {
    engine.stop()
    setPlaying(false)
    setCurrentBeat(-1)
  }
  const toggle = () => (playing ? stop() : start())

  return { playing, currentBeat, start, stop, toggle }
}
