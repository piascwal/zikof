import { useEffect, useRef, useState } from 'react'
import { BeatScheduler } from '../lib/audio/metronome'
import { markPracticed } from '../lib/course/progress'
import { getAudioContext, stopAllNotes } from '../lib/audio/engine'

interface SequencerOptions {
  bpm: number
  totalSteps: number
  /** Pas par temps : 1 = noires, 2 = croches, 4 = doubles croches. */
  subdivision?: number
  swing?: boolean
  /** Pas de décompte avant de commencer ; `onStep` les reçoit numérotés de -leadIn à -1. */
  leadIn?: number
  /** Appelé un peu en avance, avec l'heure audio exacte à laquelle jouer le pas. */
  onStep: (step: number, time: number) => void
}

/** Boucle rythmique partagée par le métronome, les rythmiques, le jam, les gammes et la tablature. */
export function useSequencer({ bpm, totalSteps, subdivision = 1, swing = false, leadIn = 0, onStep }: SequencerOptions) {
  const schedulerRef = useRef<BeatScheduler | null>(null)
  const [playing, setPlaying] = useState(false)
  const [step, setStep] = useState(-1)
  const timers = useRef(new Set<number>())
  const onStepRef = useRef(onStep)

  useEffect(() => {
    onStepRef.current = onStep
  })

  useEffect(() => {
    const scheduler = (schedulerRef.current ??= new BeatScheduler())
    scheduler.bpm = bpm
    scheduler.totalSteps = Math.max(1, totalSteps)
    scheduler.subdivision = subdivision
    scheduler.swing = swing
    scheduler.leadIn = leadIn
  }, [bpm, totalSteps, subdivision, swing, leadIn])

  useEffect(() => {
    const scheduler = (schedulerRef.current ??= new BeatScheduler())
    const pending = timers.current
    scheduler.onStep = (s, time) => {
      onStepRef.current(s, time)
      const delay = Math.max(0, (time - getAudioContext().currentTime) * 1000)
      const id = window.setTimeout(() => {
        pending.delete(id)
        setStep(s)
      }, delay)
      pending.add(id)
    }
    return () => {
      const wasRunning = scheduler.running
      scheduler.stop()
      pending.forEach((id) => window.clearTimeout(id))
      pending.clear()
      if (wasRunning) stopAllNotes()
    }
  }, [])

  // L'écran reste allumé tant que ça joue : les mains sont sur l'instrument.
  useEffect(() => {
    if (!playing || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let cancelled = false
    const acquire = () => {
      if (document.visibilityState !== 'visible') return
      navigator.wakeLock.request('screen').then(
        (l) => {
          if (cancelled) void l.release()
          else lock = l
        },
        () => {},
      )
    }
    acquire()
    document.addEventListener('visibilitychange', acquire)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', acquire)
      void lock?.release()
    }
  }, [playing])

  // Une minute de jeu compte comme une journée de pratique.
  useEffect(() => {
    if (!playing) return
    const id = window.setTimeout(markPracticed, 60_000)
    return () => window.clearTimeout(id)
  }, [playing])

  function start() {
    schedulerRef.current?.start()
    setPlaying(true)
  }

  function stop() {
    schedulerRef.current?.stop()
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current.clear()
    stopAllNotes()
    setPlaying(false)
    setStep(-1)
  }

  return { playing, step, start, stop, toggle: () => (playing ? stop() : start()) }
}
