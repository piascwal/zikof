import { useMemo, useState } from 'react'
import { useAppSettings } from '../../context/AppSettings'
import { useBand } from '../../hooks/useBand'
import { isTempo } from '../../hooks/usePersistentState'
import type { Tone } from '../../lib/audio/engine'
import type { LessonStep } from '../../lib/course/lessons'
import { scaleBox } from '../../lib/labels'
import { chordLabel } from '../../lib/music/chords'
import { ChordDiagram } from '../fretboard/ChordDiagram'
import { Chart } from '../jam/Chart'
import { MixRow } from '../jam/MixRow'
import { ScaleBoard } from '../fretboard/ScaleBoard'
import { StrumPatternView } from '../tempo/StrumPatternView'
import { PlayButton, TempoStepper } from '../ui/Controls'
import { StepLayout } from './StepLayout'

/** Jouer avec le groupe : rythmique seule, suite d'accords ou solo. */
export function BandStep({ step, onDone }: { step: Extract<LessonStep, { kind: 'band' }>; onDone: () => void }) {
  const { instrument, naming, tone: appTone } = useAppSettings()
  const [bpm, setBpm] = useState(step.bpm)
  const [tone, setTone] = useState<Tone>(step.tone ?? appTone)
  const [mix, setMix] = useState({ drums: true, bass: true, guitar: true })
  const [tried, setTried] = useState(false)
  const chords = useMemo(() => step.bars.map(([root, quality]) => ({ root, quality })), [step])
  const band = useBand({ chords, patternId: step.pattern, bpm, mix, tone })

  const labels = step.bars.map(([r, q]) => ({ label: chordLabel(r, q, naming) }))
  const index = band.barIndex ?? 0
  const unique = step.bars.flatMap(([r, q], i) => (labels.findIndex((l) => l.label === labels[i].label) === i ? [{ i, key: `${r}-${q}` }] : []))
  const box = useMemo(() => step.solo && scaleBox(instrument, step.solo.root, step.solo.mode, step.solo.position), [step, instrument])

  return (
    <StepLayout
      title={step.title}
      tip={step.tip}
      count={band.count}
      action="Continuer"
      onAction={onDone}
      quiet={!tried || band.playing}
      transport={
        <>
          <TempoStepper bpm={bpm} onChange={(v) => isTempo(v) && setBpm(v)} />
          <PlayButton
            playing={band.playing}
            onClick={() => {
              band.toggle()
              setTried(true)
            }}
            size={56}
            label="Lancer le groupe"
          />
        </>
      }
    >
      {box ? (
        <ScaleBoard box={box} />
      ) : (
        <div className="flex justify-center gap-2">
          {unique.map(({ i, key }) => (
            <div
              key={key}
              className={`min-w-0 max-w-[150px] flex-1 rounded-md p-2 text-center transition-colors ${
                labels[index].label === labels[i].label && band.playing ? 'bg-surface-3' : 'bg-surface'
              }`}
            >
              <p className="font-display text-[26px] font-black leading-none">{labels[i].label}</p>
              <ChordDiagram voicing={band.bars[i].voicing} numbers={unique.length < 3} className={`mt-1.5 w-full ${unique.length === 1 ? 'h-[130px]' : 'h-[104px]'}`} />
            </div>
          ))}
        </div>
      )}
      {step.bars.length > 1 && <Chart bars={labels} index={band.barIndex ?? -1} disabled />}
      {!box && <StrumPatternView steps={band.pattern.steps} current={band.stepInBar} />}
      <MixRow mix={mix} onMix={setMix} tone={tone} onTone={setTone} />
    </StepLayout>
  )
}
