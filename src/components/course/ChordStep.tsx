import { useState } from 'react'
import { ChevronsDown, ListMusic } from 'lucide-react'
import { useAppSettings } from '../../context/AppSettings'
import { playChordMidis } from '../../lib/audio/engine'
import type { LessonStep } from '../../lib/course/lessons'
import { placement, voicingMidis } from '../../lib/labels'
import { chordLabel, chordToneNames, getVoicings } from '../../lib/music/chords'
import { StrumBoard } from '../fretboard/StrumBoard'
import { Button } from '../ui/Controls'
import { StepLayout } from './StepLayout'

/** Comment on dit le type d'accord à l'oral. */
const SPOKEN: Record<string, string> = { maj: 'majeur', min: 'mineur', '7': 'septième' }

export function ChordStep({ step, onDone }: { step: Extract<LessonStep, { kind: 'chord' }>; onDone: () => void }) {
  const { instrument, naming } = useAppSettings()
  const [strumKey, setStrumKey] = useState(0)
  const [root, quality] = step.chord
  const voicing = getVoicings(instrument, root, quality)[0]
  // Le nom en toutes lettres d'abord : « Em » ne dit rien à un débutant.
  const note = chordToneNames(root, quality, 'solfege')[0]
  const name = quality === '5' ? `Power chord de ${note.toLowerCase()}` : `${note} ${SPOKEN[quality]}`

  function play(gap: number) {
    playChordMidis(voicingMidis(instrument.tuning, voicing.frets).filter((m) => m !== null), gap)
    setStrumKey((k) => k + 1)
  }

  return (
    <StepLayout title={`${name} (${chordLabel(root, quality, naming)})`} tip={step.tip} action="Toutes les cordes sonnent" onAction={onDone}>
      <div className="grid items-center gap-x-8 gap-y-4 landscape:grid-cols-2">
        <StrumBoard
          voicing={voicing}
          labels={voicing.fingers?.map((f) => (f ? String(f) : null))}
          strumKey={strumKey}
          className="h-[min(270px,34svh)] w-full landscape:h-[min(300px,50svh)]"
        />
        <div className="flex flex-col gap-4">
          <ul className="flex flex-col gap-1.5">
            {placement(voicing).map((line) => (
              <li key={line.text} className="flex items-center gap-3 text-[16px]">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[15px] font-bold ${
                    line.finger ? 'bg-accent text-on-accent' : 'bg-surface-3 text-text-muted'
                  }`}
                >
                  {line.finger ?? '×'}
                </span>
                {line.text}
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <Button className="flex-1" onClick={() => play(0.03)}>
              <ChevronsDown size={20} /> Écouter
            </Button>
            <Button className="flex-1" onClick={() => play(0.45)}>
              <ListMusic size={19} /> Corde par corde
            </Button>
          </div>
        </div>
      </div>
    </StepLayout>
  )
}
