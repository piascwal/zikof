import { useAppSettings } from '../../context/AppSettings'
import type { BandMix } from '../../lib/audio/band'
import type { Tone } from '../../lib/audio/engine'

const PARTS: { id: keyof BandMix; label?: string }[] = [{ id: 'drums', label: 'Batterie' }, { id: 'bass', label: 'Basse' }, { id: 'guitar' }]

/** Interrupteurs d'ampli : qui joue, et avec quel son. */
export function MixRow({ mix, onMix, tone, onTone }: { mix: BandMix; onMix: (m: BandMix) => void; tone: Tone; onTone: (t: Tone) => void }) {
  const { instrument } = useAppSettings()
  return (
    <div role="group" aria-label="Groupe" className="flex gap-1.5">
      {PARTS.map((p) => (
        <Switch key={p.id} label={p.label ?? instrument.label} on={mix[p.id]} onClick={() => onMix({ ...mix, [p.id]: !mix[p.id] })} />
      ))}
      <Switch label="Disto" on={tone === 'crunch'} onClick={() => onTone(tone === 'crunch' ? 'clean' : 'crunch')} />
    </div>
  )
}

function Switch({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      className={`flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-md bg-surface-2 text-[14px] font-semibold transition-colors ${on ? 'text-text' : 'text-text-faint'}`}
    >
      <span
        aria-hidden="true"
        className="h-2.5 w-2.5 shrink-0 rounded-full"
        style={on ? { background: 'var(--color-lamp)', boxShadow: '0 0 8px 1px var(--color-lamp)' } : { background: '#4a3a24' }}
      />
      {label}
    </button>
  )
}
