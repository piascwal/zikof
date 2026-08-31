import { Mic, MicOff, Play } from 'lucide-react'
import { useTuner } from '../../hooks/useTuner'
import { useAppSettings } from '../../context/AppSettings'
import { noteName, pc, fretMidi } from '../../lib/music/notes'
import { playChordMidis } from '../../lib/audio/engine'

function centsColor(cents: number): string {
  const abs = Math.abs(cents)
  if (abs <= 5) return 'text-accent-strong'
  if (abs <= 15) return 'text-text'
  return 'text-danger'
}

export function TunerTab() {
  const { instrument, naming } = useAppSettings()
  const { listening, error, reading, toggle } = useTuner(instrument)

  const octave = reading ? Math.floor(reading.midi / 12) - 1 : null
  const label = reading ? `${noteName(pc(reading.midi), naming)}${octave}` : '—'
  const cents = reading?.cents ?? 0
  const gaugePercent = Math.max(-50, Math.min(50, cents))

  function playReference(stringIndex: number) {
    playChordMidis([fretMidi(instrument.tuning, stringIndex, 0)], false)
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-8 landscape:flex-row landscape:gap-16">
      <div className="flex flex-col items-center gap-5">
        <div className="text-center">
          <div className={['text-7xl font-semibold tabular-nums tracking-tight transition-colors', reading ? centsColor(cents) : 'text-text-faint'].join(' ')}>
            {label}
          </div>
          <div className="mt-1.5 text-[11px] font-medium uppercase tracking-wider text-text-faint">
            {reading ? `${reading.frequency.toFixed(1)} Hz · ${cents > 0 ? '+' : ''}${cents}¢` : listening ? 'Joue une corde…' : 'Micro coupé'}
          </div>
        </div>

        <div className="relative h-2.5 w-72 max-w-full rounded-full bg-surface-3">
          <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-border-strong" />
          <div className="absolute inset-y-0 left-1/2 w-16 -translate-x-1/2 rounded-full bg-accent-soft" />
          {reading && (
            <div
              className={['absolute top-1/2 h-4 w-4 -translate-y-1/2 -translate-x-1/2 rounded-full transition-all', centsColor(cents).replace('text-', 'bg-')].join(' ')}
              style={{ left: `${50 + gaugePercent}%` }}
            />
          )}
        </div>

        {error && <p className="max-w-64 text-center text-[12px] text-danger">{error}</p>}
      </div>

      <div className="flex flex-col items-center gap-6">
        <button
          onClick={toggle}
          className={[
            'flex h-20 w-20 items-center justify-center rounded-full shadow-panel transition-transform active:scale-95',
            listening ? 'bg-danger text-[#1a0d10]' : 'bg-accent text-[#0a0c11]',
          ].join(' ')}
        >
          {listening ? <MicOff size={28} /> : <Mic size={28} />}
        </button>

        <div className="flex gap-1.5">
          {instrument.stringLabels.map((label, i) => (
            <button
              key={i}
              onClick={() => playReference(i)}
              className={[
                'flex h-11 w-11 flex-col items-center justify-center gap-0.5 rounded-lg border text-[13px] font-semibold transition-colors',
                reading?.closestString === i
                  ? 'border-accent bg-accent-soft text-accent-strong'
                  : 'border-border bg-surface-2 text-text-muted hover:bg-surface-3',
              ].join(' ')}
            >
              {label}
              <Play size={9} className="opacity-50" />
            </button>
          ))}
        </div>
        <p className="max-w-56 text-center text-[11.5px] text-text-faint">
          Touche une corde pour entendre sa note de référence, ou active le micro pour accorder en temps réel.
        </p>
      </div>
    </div>
  )
}
