import { Mic, MicOff } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { VuMeter } from '../components/tuner/VuMeter'
import { Button } from '../components/ui/Controls'
import { useAppSettings } from '../context/AppSettings'
import { useTuner } from '../hooks/useTuner'
import { playChordMidis } from '../lib/audio/engine'
import { stringNames } from '../lib/labels'
import { noteName, pc } from '../lib/music/notes'

const IN_TUNE = 5

export default function TunerPage() {
  const { instrument, naming } = useAppSettings()
  const { listening, error, reading, toggle } = useTuner(instrument)
  const names = stringNames(instrument, naming)

  const cents = reading?.cents ?? 0
  const inTune = reading !== null && Math.abs(cents) <= IN_TUNE
  const advice = !listening
    ? 'Active le micro, puis joue une corde à vide.'
    : !reading
      ? 'Joue une corde, une seule à la fois.'
      : inTune
        ? 'Juste !'
        : cents < 0
          ? 'Trop bas : tends un peu la corde.'
          : 'Trop haut : détends un peu la corde.'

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
              {reading ? noteName(pc(reading.midi), naming) : '–'}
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
            <p className="mb-2 text-[15px] text-text-muted">À l'oreille : touche une corde pour entendre sa note.</p>
            <div className="flex gap-1.5">
              {names.map((name, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Écouter la corde ${names.length - i}, ${name}`}
                  onClick={() => playChordMidis([instrument.tuning[i]])}
                  className={`h-16 min-w-0 flex-1 rounded-md transition-colors ${
                    reading?.closestString === i ? 'bg-lamp text-ink' : 'bg-surface-2 hover:bg-surface-3'
                  }`}
                >
                  <span className="block font-display text-[24px] font-extrabold leading-none">{name}</span>
                  <span className="text-[13px] opacity-70">{names.length - i}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
