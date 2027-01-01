import type { Ref } from 'react'
import { X } from 'lucide-react'
import { useAppSettings } from '../../context/AppSettings'
import { playChordMidis, setTone as setEngineTone, type Tone } from '../../lib/audio/engine'
import { INSTRUMENT_LIST } from '../../lib/instruments'
import { voicingMidis } from '../../lib/labels'
import { IconButton, Segmented } from '../ui/Controls'

export function SettingsSheet({ ref }: { ref: Ref<HTMLDialogElement> }) {
  const { instrument, setInstrumentId, naming, setNaming, tone, setTone } = useAppSettings()

  function pickTone(next: Tone) {
    setTone(next)
    setEngineTone(next)
    playChordMidis(voicingMidis(instrument.tuning, instrument.demoChordFrets).filter((m) => m !== null))
  }

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label="Réglages"
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <div className="flex flex-col gap-5 p-5 pb-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[28px] font-extrabold leading-none">Réglages</h2>
          <form method="dialog">
            <IconButton label="Fermer" type="submit">
              <X size={20} />
            </IconButton>
          </form>
        </div>
        <Setting title="Instrument">
          <Segmented label="Instrument" options={INSTRUMENT_LIST} value={instrument.id} onChange={setInstrumentId} />
        </Setting>
        <Setting title="Nom des notes">
          <Segmented
            label="Nom des notes"
            options={[
              { id: 'letters', label: 'C D E' },
              { id: 'solfege', label: 'Do Ré Mi' },
            ]}
            value={naming}
            onChange={setNaming}
          />
        </Setting>
        <Setting title="Son">
          <Segmented
            label="Son"
            options={[
              { id: 'clean', label: 'Clair' },
              { id: 'crunch', label: 'Saturé' },
            ]}
            value={tone}
            onChange={pickTone}
          />
        </Setting>
      </div>
    </dialog>
  )
}

function Setting({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[15px] font-semibold text-text-muted">{title}</p>
      {children}
    </div>
  )
}
