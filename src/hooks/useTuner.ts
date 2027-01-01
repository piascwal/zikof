import { useEffect, useRef, useState } from 'react'
import { getAudioContext } from '../lib/audio/engine'
import { autoCorrelate, pitchInfoFromFrequency } from '../lib/audio/pitchDetect'
import type { Instrument } from '../lib/instruments/types'

/** La corde s'éteint vite : on garde la dernière mesure affichée un instant. */
const HOLD_MS = 1200

export interface TunerReading {
  frequency: number
  midi: number
  cents: number
  closestString: number
}

export function useTuner(instrument: Instrument) {
  const [listening, setListening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reading, setReading] = useState<TunerReading | null>(null)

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
  const lastRef = useRef({ midi: -1, at: 0 })

  function loop() {
    const analyser = analyserRef.current
    const buf = bufRef.current
    if (!analyser || !buf) return
    analyser.getFloatTimeDomainData(buf)

    frameRef.current++
    if (frameRef.current % 3 === 0) {
      const freq = autoCorrelate(buf, getAudioContext().sampleRate)
      if (freq !== -1 && freq > 25 && freq < 1600) {
        const { roundedMidi, cents } = pitchInfoFromFrequency(freq)
        // Nouvelle corde : on repart de sa mesure au lieu de glisser depuis l'ancienne.
        if (roundedMidi !== lastRef.current.midi) smoothedCentsRef.current = cents
        else smoothedCentsRef.current += (cents - smoothedCentsRef.current) * 0.35
        lastRef.current = { midi: roundedMidi, at: performance.now() }
        const tuning = instrumentRef.current.tuning
        let closest = 0
        let best = Infinity
        tuning.forEach((m, i) => {
          const d = Math.abs(roundedMidi - m)
          if (d < best) {
            best = d
            closest = i
          }
        })
        setReading({ frequency: freq, midi: roundedMidi, cents: Math.round(smoothedCentsRef.current), closestString: closest })
      } else if (performance.now() - lastRef.current.at > HOLD_MS) {
        lastRef.current.midi = -1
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
  }

  useEffect(() => () => stop(), [])

  const toggle = () => (listening ? stop() : start())

  return { listening, error, reading, start, stop, toggle }
}
