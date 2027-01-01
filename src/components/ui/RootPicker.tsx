import { useAppSettings } from '../../context/AppSettings'
import { noteName } from '../../lib/music/notes'

const NATURALS = [0, 2, 4, 5, 7, 9, 11]
/** Altérations et leur place : à cheval sur les deux touches blanches voisines. */
const SHARPS = [
  { pc: 1, slot: 1 },
  { pc: 3, slot: 2 },
  { pc: 6, slot: 4 },
  { pc: 8, slot: 5 },
  { pc: 10, slot: 6 },
]

/** Les 12 notes disposées comme une octave de clavier : deux rangées au lieu de trois. */
export function RootPicker({ root, onChange, label = 'Fondamentale' }: { root: number; onChange: (r: number) => void; label?: string }) {
  const { naming } = useAppSettings()
  const base = 'absolute flex items-center justify-center rounded-md font-semibold transition-colors'

  return (
    <div role="group" aria-label={label} className="relative h-[100px] w-full">
      {SHARPS.map(({ pc, slot }) => (
        <button
          key={pc}
          type="button"
          aria-pressed={root === pc}
          onClick={() => onChange(pc)}
          className={`${base} top-0 h-[46px] text-[14px] ${
            root === pc ? 'bg-accent text-on-accent' : 'bg-surface-3 text-text-muted hover:text-text'
          }`}
          style={{ left: `calc(${(slot - 0.5) * (100 / 7)}% + 3px)`, width: `calc(${100 / 7}% - 6px)` }}
        >
          {noteName(pc, naming)}
        </button>
      ))}
      {NATURALS.map((pc, i) => (
        <button
          key={pc}
          type="button"
          aria-pressed={root === pc}
          onClick={() => onChange(pc)}
          className={`${base} bottom-0 h-[48px] text-[16px] ${
            root === pc ? 'bg-accent text-on-accent' : 'bg-cream text-ink hover:bg-text'
          }`}
          style={{ left: `calc(${i * (100 / 7)}% + 2px)`, width: `calc(${100 / 7}% - 4px)` }}
        >
          {noteName(pc, naming)}
        </button>
      ))}
    </div>
  )
}
