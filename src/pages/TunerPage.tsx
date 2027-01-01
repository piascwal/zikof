import { Check, Mic, MicOff } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { VuMeter } from '../components/tuner/VuMeter'
import { Button } from '../components/ui/Controls'
import { useAppSettings } from '../context/AppSettings'
import { IN_TUNE, useTuner } from '../hooks/useTuner'
import { playChordMidis } from '../lib/audio/engine'
import { stringNames } from '../lib/labels'

const inSemitones = (cents: number) => {
  const n = Math.round(Math.abs(cents) / 100)
  return n === 1 ? "d'un demi-ton" : `de ${n} demi-tons`
}

/** Changer d'instrument coupe le micro et oublie les cordes déjà accordées. */
export default function TunerPage() {
  const { instrument } = useAppSettings()
  return <Tuner key={instrument.id} />
}

function Tuner() {
  const { instrument, naming } = useAppSettings()
  const { listening, error, reading, tuned, locked, lock, toggle } = useTuner(instrument)
  const names = stringNames(instrument, naming)

  const cents = reading?.cents ?? 0
  const inTune = reading !== null && Math.abs(cents) <= IN_TUNE
  const far = Math.abs(cents) >= 75
  const allTuned = tuned.length === names.length
  const advice = !listening
    ? 'Active le micro, puis joue une corde à vide.'
    : !reading
      ? allTuned
        ? 'Tout est accordé, à toi de jouer.'
        : locked !== null
          ? `Joue la corde de ${names[locked]}.`
          : 'Joue une corde, une seule à la fois.'
      : inTune
        ? 'Juste !'
        : cents < 0
          ? `Trop bas${far ? ` ${inSemitones(cents)}` : ''} : tends la corde.`
          : `Trop haut${far ? ` ${inSemitones(cents)}` : ''} : détends la corde.`

  return (
    <>
      <PageHeader title="Accordeur" back />
      <div className="mx-auto grid w-full max-w-5xl items-center gap-x-10 gap-y-5 px-4 pb-6 landscape:grid-cols-2">
        <div className="mx-auto w-full max-w-[420px]">
          <VuMeter cents={cents} active={reading !== null} inTune={inTune} />
        </div>

        <div className="flex flex-col gap-5">
          <div className="text-center">
            <p
              className={`font-display text-[88px] font-black leading-[0.85] ${reading ? (inTune ? 'text-[#5fd39a]' : 'text-text') : 'invisible'}`}
            >
              {reading ? names[reading.stringIndex] : '–'}
            </p>
            <p role="status" className="mt-3 text-[17px] font-medium">
              {advice}
            </p>
            <p className="mt-0.5 h-6 text-[15px] tabular-nums text-text-faint">
              {reading && `${reading.frequency.toFixed(1)} Hz, ${cents > 0 ? '+' : ''}${cents} cents`}
            </p>
          </div>

          <Button variant={listening ? 'quiet' : 'primary'} className="h-14" onClick={toggle}>
            {listening ? <MicOff size={21} /> : <Mic size={21} />}
            {listening ? 'Couper le micro' : 'Activer le micro'}
          </Button>
          {error && (
            <p role="alert" className="text-center text-[15px] text-danger">
              {error}
            </p>
          )}

          <div>
            <p className="mb-2 text-[15px] text-text-muted">
              {listening
                ? 'La corde est reconnue toute seule. Si elle est très détendue, touche la bonne.'
                : "À l'oreille : touche une corde pour entendre sa note."}
            </p>
            <div className="flex gap-1.5">
              {names.map((name, i) => {
                const aimed = reading ? reading.stringIndex === i : locked === i
                const done = tuned.includes(i)
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={listening ? locked === i : undefined}
                    aria-label={`${listening ? 'Accorder' : 'Écouter'} la corde ${names.length - i}, ${name}${done ? ', accordée' : ''}`}
                    onClick={() => (listening ? lock(locked === i ? null : i) : playChordMidis([instrument.tuning[i]]))}
                    className={`relative h-16 min-w-0 flex-1 rounded-md border-2 transition-colors ${
                      locked === i ? 'border-lamp' : 'border-transparent'
                    } ${aimed ? 'bg-lamp text-ink' : 'bg-surface-2 hover:bg-surface-3'}`}
                  >
                    <span className="block font-display text-[24px] font-extrabold leading-none">{name}</span>
                    {done ? (
                      <Check size={18} strokeWidth={3} className={`mx-auto mt-1 ${aimed ? '' : 'text-[#5fd39a]'}`} />
                    ) : (
                      <span className="text-[13px] opacity-70">{names.length - i}</span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
