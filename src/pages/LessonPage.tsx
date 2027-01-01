import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight, Check, X } from 'lucide-react'
import { BandStep } from '../components/course/BandStep'
import { ChangeStep } from '../components/course/ChangeStep'
import { ChordStep } from '../components/course/ChordStep'
import { ScaleStep } from '../components/course/ScaleStep'
import { TuneStep } from '../components/course/TuneStep'
import { useAppSettings } from '../context/AppSettings'
import { lessonsFor, type Lesson, type LessonStep } from '../lib/course/lessons'
import { loadProgress, markPracticed, updateProgress } from '../lib/course/progress'

export default function LessonPage() {
  const { id } = useParams()
  const { instrument } = useAppSettings()
  const lesson = lessonsFor(instrument.id).find((l) => l.id === id)
  if (!lesson) return <Navigate to="/" replace />
  return <LessonPlayer key={lesson.id} lesson={lesson} />
}

/** Une leçon, étape par étape, sans rien d'autre à l'écran. */
function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const { instrument } = useAppSettings()
  const [index, setIndex] = useState(() => {
    const { current } = loadProgress(instrument.id)
    return current?.id === lesson.id && current.step < lesson.steps.length ? current.step : 0
  })
  const finished = index >= lesson.steps.length

  function go(step: number) {
    setIndex(step)
    if (step > index) markPracticed()
    if (step < lesson.steps.length) {
      updateProgress(instrument.id, { current: { id: lesson.id, step } })
      return
    }
    const { done } = loadProgress(instrument.id)
    updateProgress(instrument.id, { current: null, done: done.includes(lesson.id) ? done : [...done, lesson.id] })
  }

  return (
    <div className="flex min-h-full flex-col">
      <header className="safe-top sticky top-0 z-10 bg-bg">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center gap-3 px-4">
          <Link to="/" aria-label="Quitter la leçon" className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center text-text-muted hover:text-text">
            <X size={24} />
          </Link>
          <div className="flex flex-1 gap-1" role="progressbar" aria-label="Avancement de la leçon" aria-valuemin={0} aria-valuemax={lesson.steps.length} aria-valuenow={index}>
            {lesson.steps.map((_, i) => (
              <button
                key={i}
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                disabled={i >= index}
                onClick={() => go(i)}
                className="flex h-11 flex-1 items-center"
              >
                <span className={`h-1.5 w-full rounded-full ${i < index ? 'bg-accent' : i === index ? 'bg-lamp' : 'bg-surface-3'}`} />
              </button>
            ))}
          </div>
        </div>
      </header>
      {finished ? <Finished lesson={lesson} /> : <Step key={index} step={lesson.steps[index]} onDone={() => go(index + 1)} />}
    </div>
  )
}

function Step({ step, onDone }: { step: LessonStep; onDone: () => void }) {
  switch (step.kind) {
    case 'tune':
      return <TuneStep onDone={onDone} />
    case 'chord':
      return <ChordStep step={step} onDone={onDone} />
    case 'change':
      return <ChangeStep step={step} onDone={onDone} />
    case 'band':
      return <BandStep step={step} onDone={onDone} />
    case 'scale':
      return <ScaleStep step={step} onDone={onDone} />
  }
}

function Finished({ lesson }: { lesson: Lesson }) {
  const { instrument } = useAppSettings()
  const { done } = loadProgress(instrument.id)
  const next = lessonsFor(instrument.id).find((l) => !done.includes(l.id))
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-6 pb-16 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-lamp text-ink">
        <Check size={44} strokeWidth={3} />
      </span>
      <h1 className="mt-2 font-display text-[44px] font-black leading-none">Leçon terminée</h1>
      <p className="text-[17px] text-text-muted">{lesson.title}</p>
      <div className="mt-6 flex w-full flex-col gap-2">
        <Link
          to={next ? `/lecon/${next.id}` : '/jam'}
          replace
          className="flex min-h-14 items-center justify-center gap-2 rounded-md bg-accent px-4 text-[17px] font-bold text-on-accent"
        >
          {next ? `Suivante : ${next.title}` : 'Jouer avec le groupe'} <ArrowRight size={20} className="shrink-0" />
        </Link>
        <Link to="/" replace className="flex h-12 items-center justify-center rounded-md bg-surface-2 text-[16px] font-semibold">
          Retour à l'accueil
        </Link>
      </div>
    </div>
  )
}
