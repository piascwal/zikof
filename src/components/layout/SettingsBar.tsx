import { useAppSettings } from '../../context/AppSettings'
import { INSTRUMENT_LIST } from '../../lib/instruments'

export function SettingsBar() {
  const { instrument, setInstrumentId, naming, setNaming } = useAppSettings()

  return (
    <div className="safe-top flex shrink-0 items-center justify-between gap-2 border-b border-border bg-surface px-3 py-1.5 landscape:px-4">
      <div className="flex gap-0.5 rounded-md bg-surface-2 p-0.5">
        {INSTRUMENT_LIST.map((i) => (
          <button
            key={i.id}
            onClick={() => setInstrumentId(i.id)}
            className={[
              'rounded px-2.5 py-1 text-[11.5px] font-medium transition-colors',
              instrument.id === i.id
                ? 'bg-accent text-[#0a0c11]'
                : 'text-text-faint hover:text-text-muted',
            ].join(' ')}
          >
            {i.label}
          </button>
        ))}
      </div>

      <div className="flex gap-0.5 rounded-md bg-surface-2 p-0.5">
        {(['letters', 'solfege'] as const).map((n) => (
          <button
            key={n}
            onClick={() => setNaming(n)}
            className={[
              'rounded px-2.5 py-1 text-[11.5px] font-medium transition-colors',
              naming === n ? 'bg-surface-3 text-accent-strong' : 'text-text-faint hover:text-text-muted',
            ].join(' ')}
          >
            {n === 'letters' ? 'C D E' : 'Do Ré Mi'}
          </button>
        ))}
      </div>
    </div>
  )
}
