import { useState } from 'react'
import { ArrowDown, ArrowUp, Play, Pause, Minus, Plus } from 'lucide-react'
import { RHYTHM_PATTERNS } from '../../lib/music/rhythms'
import { useStrumPattern } from '../../hooks/useStrumPattern'
import { useAppSettings } from '../../context/AppSettings'

export function RhythmTab() {
  const { instrument } = useAppSettings()
  const [patternId, setPatternId] = useState(RHYTHM_PATTERNS[0].id)
  const [bpm, setBpm] = useState(90)
  const pattern = RHYTHM_PATTERNS.find((p) => p.id === patternId)!
  const { playing, currentStep, toggle } = useStrumPattern(bpm, pattern, instrument.demoChordFrets, instrument.tuning)

  function clampBpm(v: number) {
    setBpm(Math.min(220, Math.max(40, v)))
  }

  return (
    <div className="flex flex-1 flex-col">
      <p className="px-4 pt-3 text-[12px] text-text-muted landscape:px-5">
        Démo sur un accord ouvert de {instrument.label.toLowerCase()}
      </p>

      <div className="flex-1 overflow-y-auto px-4 py-4 landscape:px-5">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 landscape:grid-cols-4">
          {RHYTHM_PATTERNS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPatternId(p.id)}
              className={[
                'rounded-lg border px-3.5 py-3 text-left transition-colors',
                patternId === p.id
                  ? 'border-accent/40 bg-surface-2 ring-1 ring-inset ring-accent/30'
                  : 'border-border bg-surface hover:bg-surface-2',
              ].join(' ')}
            >
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-text">{p.label}</span>
                <span className="text-[10.5px] text-text-faint">{p.timeSignature}</span>
              </div>
              <div className="mt-2 flex gap-1">
                {p.steps.map((s, i) => (
                  <span key={i} className="flex h-4 w-4 items-center justify-center text-text-faint">
                    {s === 'D' && <ArrowDown size={13} strokeWidth={2.25} />}
                    {s === 'U' && <ArrowUp size={13} strokeWidth={2.25} />}
                    {s === '-' && <span className="block h-[2px] w-1.5 rounded-full bg-current opacity-40" />}
                  </span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-border px-5 py-4">
        <div className="mx-auto flex max-w-md flex-col items-center gap-4">
          <div className="flex items-center justify-center gap-1.5">
            {pattern.steps.map((s, i) => (
              <div
                key={i}
                className={[
                  'flex h-9 w-9 items-center justify-center rounded-lg border transition-colors',
                  currentStep === i
                    ? 'border-accent bg-accent-soft text-accent-strong'
                    : 'border-border text-text-faint',
                ].join(' ')}
              >
                {s === 'D' && <ArrowDown size={16} strokeWidth={2.25} />}
                {s === 'U' && <ArrowUp size={16} strokeWidth={2.25} />}
                {s === '-' && <span className="block h-[2px] w-2 rounded-full bg-current opacity-40" />}
              </div>
            ))}
          </div>

          <div className="flex w-full items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => clampBpm(bpm - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-2 text-text-muted hover:bg-surface-3"
              >
                <Minus size={14} />
              </button>
              <span className="w-14 text-center text-[15px] font-semibold tabular-nums text-text">{bpm}</span>
              <button
                onClick={() => clampBpm(bpm + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-2 text-text-muted hover:bg-surface-3"
              >
                <Plus size={14} />
              </button>
            </div>

            <button
              onClick={toggle}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-[#0a0c11] active:scale-95"
            >
              {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" className="ml-0.5" />}
            </button>

            <div className="w-24" />
          </div>
        </div>
      </div>
    </div>
  )
}
