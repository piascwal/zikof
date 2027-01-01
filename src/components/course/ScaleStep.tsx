import { useMemo, useState } from 'react'
import { Play, Square } from 'lucide-react'
import { useAppSettings } from '../../context/AppSettings'
import { isTempo } from '../../hooks/usePersistentState'
import { useScaleRun } from '../../hooks/useScaleRun'
import type { LessonStep } from '../../lib/course/lessons'
import { scaleBox } from '../../lib/labels'
import { ScaleBoard } from '../fretboard/ScaleBoard'
import { Button, TempoStepper } from '../ui/Controls'
import { StepLayout } from './StepLayout'

export function ScaleStep({ step, onDone }: { step: Extract<LessonStep, { kind: 'scale' }>; onDone: () => void }) {
  const { instrument } = useAppSettings()
  const [bpm, setBpm] = useState(step.bpm)
  const box = useMemo(() => scaleBox(instrument, step.root, step.mode, step.position), [instrument, step])
  const { playing, toggle, activeKey } = useScaleRun(box.notes, bpm)

  return (
    <StepLayout title={step.title} tip={step.tip} action="Continuer" onAction={onDone} quiet={playing}>
      <ScaleBoard box={box} activeKey={activeKey} />
      <div className="flex gap-2">
        <Button variant="primary" className="flex-1" onClick={toggle}>
          {playing ? <Square size={17} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
          {playing ? 'Arrêter' : 'Écouter'}
        </Button>
        <TempoStepper bpm={bpm} onChange={(v) => isTempo(v) && setBpm(v)} />
      </div>
    </StepLayout>
  )
}
