import { useState } from 'react'
import { StrumBoard } from '../components/fretboard/StrumBoard'
import { PageHeader } from '../components/layout/PageHeader'
import { StrumPatternView } from '../components/tempo/StrumPatternView'
import { TempoSwitch } from '../components/tempo/TempoSwitch'
import { PlayButton, TempoStepper } from '../components/ui/Controls'
import { useAppSettings } from '../context/AppSettings'
import { isTempo, usePersistentState } from '../hooks/usePersistentState'
import { useSequencer } from '../hooks/useSequencer'
import { strum } from '../lib/audio/engine'
import { voicingMidis } from '../lib/labels'
import { RHYTHM_PATTERNS } from '../lib/music/rhythms'

export default function RhythmsPage() {
  const { instrument } = useAppSettings()
  const [patternId, setPatternId] = usePersistentState('rhythm', 'pop', (id) => RHYTHM_PATTERNS.some((p) => p.id === id))
  const [bpm, setBpm] = usePersistentState<number>('rhythm-bpm', 90, isTempo)
  const [strumKey, setStrumKey] = useState(0)
  const pattern = RHYTHM_PATTERNS.find((p) => p.id === patternId)!
  const midis = voicingMidis(instrument.tuning, instrument.demoChordFrets)

  const { playing, step, toggle } = useSequencer({
    bpm,
    totalSteps: pattern.steps.length,
    subdivision: 2,
    swing: pattern.swing,
    onStep: (s, time) => {
      const stroke = pattern.steps[s]
      if (stroke === undefined || stroke === '-') return
      strum(midis, time, stroke === 'D', s % 2 === 0)
      setStrumKey((k) => k + 1)
    },
  })

  return (
    <>
      <PageHeader title="Tempo" />
      <TempoSwitch value="/rythmiques" />
      <div className="mx-auto grid w-full max-w-5xl gap-x-10 gap-y-5 px-4 pb-6 landscape:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <div>
            <p className="font-display text-[40px] font-black leading-none">{pattern.label}</p>
            <p className="mt-1.5 text-[16px] text-text-muted">Une mesure à {pattern.timeSignature}, en boucle sur un accord ouvert</p>
          </div>
          <StrumPatternView steps={pattern.steps} current={step} />
          <div className="flex items-center justify-between gap-4">
            <TempoStepper bpm={bpm} onChange={(v) => isTempo(v) && setBpm(v)} />
            <PlayButton playing={playing} onClick={toggle} size={68} label="Jouer la rythmique" />
          </div>
          <StrumBoard
            voicing={{ frets: instrument.demoChordFrets, baseFret: 1 }}
            strumKey={strumKey}
            className="mx-auto hidden h-[240px] landscape:block"
          />
        </div>
        <ul className="divide-y divide-border border-y border-border">
          {RHYTHM_PATTERNS.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                aria-pressed={p.id === patternId}
                onClick={() => setPatternId(p.id)}
                className={`flex min-h-16 w-full items-center justify-between gap-3 px-3 text-left transition-colors ${
                  p.id === patternId ? 'bg-accent-soft text-text' : 'text-text-muted hover:bg-surface'
                }`}
              >
                <span className="min-w-0">
                  <span className="block text-[16px] font-semibold leading-tight text-text">{p.label}</span>
                  <span className="text-[14px] text-text-faint">{p.timeSignature}
                    {p.swing && ', ternaire'}
                  </span>
                </span>
                <StrumPatternView steps={p.steps} size="sm" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
