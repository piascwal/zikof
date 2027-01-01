import { useState } from 'react'
import { ArrowLeftRight, Minus, Plus, RotateCcw } from 'lucide-react'
import { useAppSettings } from '../../context/AppSettings'
import { useSequencer } from '../../hooks/useSequencer'
import { playClick } from '../../lib/audio/engine'
import { pairKey, type LessonChord, type LessonStep } from '../../lib/course/lessons'
import { loadProgress, updateProgress } from '../../lib/course/progress'
import { chordLabel, getVoicings } from '../../lib/music/chords'
import { ChordDiagram } from '../fretboard/ChordDiagram'
import { IconButton } from '../ui/Controls'
import { StepLayout } from './StepLayout'

const SECONDS = 60

/** Exercice d'une minute : le plus de changements propres entre deux accords. On compte soi-même, les mains sont prises. */
export function ChangeStep({ step, onDone }: { step: Extract<LessonStep, { kind: 'change' }>; onDone: () => void }) {
  const { instrument, naming } = useAppSettings()
  const key = pairKey(step.from, step.to)
  const [best] = useState(() => loadProgress(instrument.id).best[key] as number | undefined)
  const [over, setOver] = useState(false)
  const [count, setCount] = useState(best ?? 10)

  // Un pas par seconde, après trois secondes pour reprendre l'instrument.
  const { playing, step: second, start, stop } = useSequencer({
    bpm: 60,
    totalSteps: SECONDS + 1,
    leadIn: 3,
    onStep: (s, time) => {
      if (s < 0) playClick(time, 'beat')
      else if (s === 0 || s === SECONDS) playClick(time, 'accent')
      // Laisse sonner le dernier clic, puis demande le résultat.
      if (s === SECONDS) window.setTimeout(finish, 400)
    },
  })
  function finish() {
    stop()
    setOver(true)
  }
  const counting = playing && second < 0
  const left = SECONDS - Math.max(0, second)

  function save() {
    const { best: all } = loadProgress(instrument.id)
    updateProgress(instrument.id, { best: { ...all, [key]: Math.max(count, all[key] ?? 0) } })
    onDone()
  }

  const names = [step.from, step.to].map(([r, q]) => chordLabel(r, q, naming))

  return (
    <StepLayout
      title={`${names[0]} et ${names[1]} en une minute`}
      tip={step.tip}
      action={over ? 'Enregistrer et continuer' : playing ? 'Arrêter' : 'Lancer la minute'}
      onAction={over ? save : playing ? stop : start}
      quiet={playing}
    >
      <div className="flex items-center justify-center gap-3">
        <Diagram chord={step.from} name={names[0]} />
        <ArrowLeftRight size={26} className="shrink-0 text-text-faint" />
        <Diagram chord={step.to} name={names[1]} />
      </div>

      {over ? (
        <div className="text-center">
          <p className="text-[17px] font-semibold">Combien de changements ?</p>
          <div className="mt-2 flex items-center justify-center gap-5">
            <IconButton label="Un de moins" className="h-14 w-14" onClick={() => setCount((c) => Math.max(0, c - 1))}>
              <Minus size={24} />
            </IconButton>
            <span className="w-28 font-display text-[80px] font-black leading-none tabular-nums">{count}</span>
            <IconButton label="Un de plus" className="h-14 w-14" onClick={() => setCount((c) => Math.min(200, c + 1))}>
              <Plus size={24} />
            </IconButton>
          </div>
          <p role="status" className="mt-2 text-[16px] text-text-muted">
            {best !== undefined && count > best
              ? `Nouveau record, l'ancien était ${best}.`
              : count >= step.goal
                ? 'Objectif atteint.'
                : `Objectif : ${step.goal}. Tu peux continuer et y revenir demain.`}
          </p>
          <button type="button" onClick={() => setOver(false)} className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-accent-strong">
            <RotateCcw size={18} /> Refaire une minute
          </button>
        </div>
      ) : (
        <div className="text-center">
          <p className={`font-display text-[104px] font-black leading-none tabular-nums ${counting ? 'text-lamp' : ''}`}>{counting ? -second : left}</p>
          <p className="mt-1 text-[16px] text-text-muted">
            {counting
              ? 'Prépare le premier accord'
              : playing
                ? 'Gratte une fois, change, et compte à voix haute'
                : `Objectif : ${step.goal} changements${best === undefined ? '' : `, ton record : ${best}`}`}
          </p>
          {!playing && (
            <button type="button" onClick={onDone} className="mt-2 min-h-11 px-4 text-[15px] font-semibold text-text-muted underline underline-offset-4">
              Passer cet exercice
            </button>
          )}
        </div>
      )}
    </StepLayout>
  )
}

function Diagram({ chord, name }: { chord: LessonChord; name: string }) {
  const { instrument } = useAppSettings()
  return (
    <div className="min-w-0 max-w-[190px] flex-1 rounded-md bg-surface-2 p-3 text-center">
      <p className="font-display text-[34px] font-black leading-none">{name}</p>
      <ChordDiagram voicing={getVoicings(instrument, chord[0], chord[1])[0]} numbers className="mt-2 h-[min(170px,21svh)] w-full" />
    </div>
  )
}
