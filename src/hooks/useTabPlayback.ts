import { useEffect, useRef, useState } from 'react'
import { BeatScheduler } from '../lib/audio/metronome'
import { getAudioContext, pluckNote, playClick } from '../lib/audio/engine'
import { fretMidi } from '../lib/music/notes'
import { COLS_PER_MEASURE, type Measure } from '../lib/tab/types'
import type { Instrument } from '../lib/instruments/types'

export function useTabPlayback(instrument: Instrument, bpm: number, measures: Measure[], metronomeOn: boolean) {
  const engineRef = useRef<BeatScheduler | null>(null)
  if (engineRef.current === null) {
    engineRef.current = new BeatScheduler()
    engineRef.current.subdivision = 4
  }
  const engine = engineRef.current

  const [playing, setPlaying] = useState(false)
  const [playhead, setPlayhead] = useState<{ measure: number; col: number } | null>(null)

  const measuresRef = useRef(measures)
  const metronomeOnRef = useRef(metronomeOn)
  const instrumentRef = useRef(instrument)
  useEffect(() => {
    measuresRef.current = measures
  }, [measures])
  useEffect(() => {
    metronomeOnRef.current = metronomeOn
  }, [metronomeOn])
  useEffect(() => {
    instrumentRef.current = instrument
  }, [instrument])

  useEffect(() => {
    engine.onStep = (step, time) => {
      const ms = measuresRef.current
      const measureIdx = Math.floor(step / COLS_PER_MEASURE) % Math.max(ms.length, 1)
      const col = step % COLS_PER_MEASURE
      const measure = ms[measureIdx]

      if (metronomeOnRef.current && col % 4 === 0) {
        playClick(time, col === 0)
      }

      if (measure) {
        const tuning = instrumentRef.current.tuning
        for (let s = 0; s < measure.cells.length; s++) {
          const v = measure.cells[s][col]
          if (typeof v === 'number') {
            pluckNote(fretMidi(tuning, s, v), time, 1.0, 0.72)
          }
        }
      }

      const ac = getAudioContext()
      const delay = Math.max(0, (time - ac.currentTime) * 1000)
      window.setTimeout(() => setPlayhead({ measure: measureIdx, col }), delay)
    }
  }, [engine])

  useEffect(() => {
    engine.bpm = bpm
  }, [engine, bpm])

  useEffect(() => {
    engine.totalSteps = Math.max(measures.length, 1) * COLS_PER_MEASURE
  }, [engine, measures.length])

  useEffect(() => () => engine.stop(), [engine])

  const start = () => {
    engine.start()
    setPlaying(true)
  }
  const stop = () => {
    engine.stop()
    setPlaying(false)
    setPlayhead(null)
  }
  const toggle = () => (playing ? stop() : start())

  return { playing, playhead, toggle }
}
