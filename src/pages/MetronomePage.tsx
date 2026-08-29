import { useRef, useState } from 'react'
import { Play, Pause, Minus, Plus } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { useMetronome } from '../hooks/useMetronome'

const SIGNATURES = [2, 3, 4, 5, 6]

export default function MetronomePage() {
  const [bpm, setBpm] = useState(100)
  const [beatsPerMeasure, setBeatsPerMeasure] = useState(4)
  const { playing, currentBeat, toggle } = useMetronome(bpm, beatsPerMeasure)
  const tapTimes = useRef<number[]>([])

  function clampBpm(v: number) {
    setBpm(Math.min(240, Math.max(30, v)))
  }

  function tapTempo() {
    const now = performance.now()
    tapTimes.current = tapTimes.current.filter((t) => now - t < 2200)
    tapTimes.current.push(now)
    if (tapTimes.current.length >= 2) {
      const intervals = tapTimes.current.slice(1).map((t, i) => t - tapTimes.current[i])
      const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length
      clampBpm(Math.round(60000 / avg))
    }
  }

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader title="Métronome" />

      <div className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-8 landscape:flex-row landscape:gap-16">
        <div className="flex flex-col items-center gap-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => clampBpm(bpm - 1)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 text-text-muted hover:bg-surface-3"
            >
              <Minus size={16} />
            </button>
            <div className="text-center">
              <div className="text-6xl font-semibold tabular-nums tracking-tight text-text">{bpm}</div>
              <div className="mt-1 text-[11px] font-medium uppercase tracking-wider text-text-faint">
                battements / min
              </div>
            </div>
            <button
              onClick={() => clampBpm(bpm + 1)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 text-text-muted hover:bg-surface-3"
            >
              <Plus size={16} />
            </button>
          </div>

          <input
            type="range"
            min={30}
            max={240}
            value={bpm}
            onChange={(e) => clampBpm(Number(e.target.value))}
            className="w-64 accent-[var(--color-accent)]"
          />

          <div className="flex items-center gap-2">
            {Array.from({ length: beatsPerMeasure }, (_, i) => (
              <div
                key={i}
                className={[
                  'h-3 w-3 rounded-full transition-colors',
                  currentBeat === i
                    ? i === 0
                      ? 'bg-accent-strong'
                      : 'bg-accent'
                    : 'bg-surface-3',
                ].join(' ')}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-6">
          <button
            onClick={toggle}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-accent text-[#0a0c11] shadow-panel transition-transform active:scale-95"
          >
            {playing ? <Pause size={30} fill="currentColor" /> : <Play size={30} fill="currentColor" className="ml-1" />}
          </button>

          <button
            onClick={tapTempo}
            className="rounded-lg border border-border px-5 py-2 text-[13px] font-medium text-text-muted hover:bg-surface-2"
          >
            Tap tempo
          </button>

          <div className="flex gap-1.5">
            {SIGNATURES.map((n) => (
              <button
                key={n}
                onClick={() => setBeatsPerMeasure(n)}
                className={[
                  'rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                  beatsPerMeasure === n
                    ? 'bg-surface-3 text-accent-strong ring-1 ring-inset ring-accent/40'
                    : 'bg-surface-2 text-text-muted hover:bg-surface-3',
                ].join(' ')}
              >
                {n}/4
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
