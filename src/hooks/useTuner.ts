import { useEffect, useRef, useState } from 'react'
import { getAudioContext } from '../lib/audio/engine'
import { autoCorrelate } from '../lib/audio/pitchDetect'
import { readString } from '../lib/audio/stringTuning'
import type { Instrument } from '../lib/instruments/types'

/** La corde s'éteint vite : on garde la dernière mesure affichée un instant. */
const HOLD_MS = 1200
/** Écart toléré, en cents, pour dire qu'une corde est juste. */
export const IN_TUNE = 5
/** Mesures justes d'affilée avant de cocher la corde (environ une demi-seconde). */
const STABLE_READINGS = 10

export interface TunerReading {
  frequency: number
  /** Écart à la corde visée. */
  cents: number
  stringIndex: number
}

export function useTuner(instrument: Instrument) {
  const [listening, setListening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reading, setReading] = useState<TunerReading | null>(null)
  /** Cordes déjà accordées depuis l'ouverture du micro. */
  const [tuned, setTuned] = useState<number[]>([])
  /** Corde imposée par l'utilisateur ; sinon, la plus proche du son entendu. */
  const [locked, setLocked] = useState<number | null>(null)
  const lockedRef = useRef<number | null>(null)
  const stableRef = useRef(0)

  const instrumentRef = useRef(instrument)
  useEffect(() => {
    instrumentRef.current = instrument
  }, [instrument])

  const streamRef = useRef<MediaStream | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const rafRef = useRef<number | null>(null)
  const bufRef = useRef<Float32Array<ArrayBuffer> | null>(null)
  const smoothedCentsRef = useRef(0)
  const frameRef = useRef(0)
  const lastRef = useRef({ string: -1, at: 0 })

  function loop() {
    const analyser = analyserRef.current
    const buf = bufRef.current
    if (!analyser || !buf) return
    analyser.getFloatTimeDomainData(buf)

    frameRef.current++
    if (frameRef.current % 3 === 0) {
      const freq = autoCorrelate(buf, getAudioContext().sampleRate)
      if (freq !== -1 && freq > 25 && freq < 1600) {
        const { stringIndex, cents } = readString(freq, instrumentRef.current.tuning, lockedRef.current)
        // Autre corde ou grand écart : on repart de la mesure au lieu de glisser depuis l'ancienne.
        const jumped = stringIndex !== lastRef.current.string || Math.abs(cents - smoothedCentsRef.current) > 60
        smoothedCentsRef.current = jumped ? cents : smoothedCentsRef.current + (cents - smoothedCentsRef.current) * 0.35
        lastRef.current = { string: stringIndex, at: performance.now() }
        const shown = Math.round(smoothedCentsRef.current)
        stableRef.current = !jumped && Math.abs(shown) <= IN_TUNE ? stableRef.current + 1 : 0
        if (stableRef.current === STABLE_READINGS) {
          navigator.vibrate?.(30)
          setTuned((t) => (t.includes(stringIndex) ? t : [...t, stringIndex]))
        }
        setReading({ frequency: freq, cents: shown, stringIndex })
      } else if (performance.now() - lastRef.current.at > HOLD_MS) {
        lastRef.current.string = -1
        stableRef.current = 0
        setReading(null)
      }
    }
    rafRef.current = requestAnimationFrame(loop)
  }

  async function start() {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      })
      streamRef.current = stream
      const ac = getAudioContext()
      const source = ac.createMediaStreamSource(stream)
      const analyser = ac.createAnalyser()
      analyser.fftSize = 2048
      source.connect(analyser)
      analyserRef.current = analyser
      bufRef.current = new Float32Array(analyser.fftSize)
      smoothedCentsRef.current = 0
      setTuned([])
      setListening(true)
      loop()
    } catch {
      setError("Impossible d'accéder au microphone. Vérifie les autorisations du navigateur pour ce site.")
    }
  }

  function stop() {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    analyserRef.current = null
    setListening(false)
    setReading(null)
    lock(null)
  }

  function lock(stringIndex: number | null) {
    lockedRef.current = stringIndex
    setLocked(stringIndex)
    setReading(null)
  }

  useEffect(() => () => stop(), [])

  const toggle = () => (listening ? stop() : start())

  return { listening, error, reading, tuned, locked, lock, start, stop, toggle }
}
