import { Link } from 'react-router-dom'
import { ArrowRight, Gauge } from 'lucide-react'
import { useAppSettings } from '../../context/AppSettings'
import { playChordMidis } from '../../lib/audio/engine'
import { stringNames } from '../../lib/labels'
import { StepLayout } from './StepLayout'

export function TuneStep({ onDone }: { onDone: () => void }) {
  const { instrument, naming } = useAppSettings()
  const names = stringNames(instrument, naming)
  return (
    <StepLayout
      title="Accorde-toi d'abord"
      tip="Un instrument faux décourage vite, même quand les doigts sont bien placés. À refaire chaque fois que tu joues."
      action="C'est accordé"
      onAction={onDone}
    >
      <Link to="/accordeur" className="flex min-h-[72px] items-center gap-4 rounded-md bg-cream px-4 text-ink">
        <Gauge size={28} className="shrink-0" />
        <span className="flex-1 text-[17px] font-bold">Ouvrir l'accordeur</span>
        <ArrowRight size={20} />
      </Link>
      <div>
        <p className="mb-2 text-[15px] text-text-muted">Ou à l'oreille, de la corde du haut à celle du bas :</p>
        <div className="flex gap-1.5">
          {names.map((name, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Écouter la corde ${names.length - i}, ${name}`}
              onClick={() => playChordMidis([instrument.tuning[i]])}
              className="h-16 min-w-0 flex-1 rounded-md bg-surface-2 font-display text-[24px] font-extrabold hover:bg-surface-3"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </StepLayout>
  )
}
