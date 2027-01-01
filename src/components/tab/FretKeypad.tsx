import type { ReactNode } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Delete } from 'lucide-react'

export type Direction = 'left' | 'right' | 'up' | 'down'

const key =
  'flex h-12 min-w-0 items-center justify-center rounded font-semibold transition-colors active:bg-surface-3'

/** Pavé de saisie : chiffres à gauche, déplacement sous le pouce droit. */
export function FretKeypad({
  onDigit,
  onClear,
  onMute,
  onMove,
}: {
  onDigit: (d: string) => void
  onClear: () => void
  onMute: () => void
  onMove: (dir: Direction) => void
}) {
  const digit = (d: string) => (
    <button key={d} type="button" onClick={() => onDigit(d)} className={`${key} bg-cream font-display text-[22px] text-ink active:bg-text`}>
      {d}
    </button>
  )
  const arrow = (dir: Direction, label: string, icon: ReactNode) => (
    <button type="button" aria-label={label} onClick={() => onMove(dir)} className={`${key} bg-surface-3 text-text`}>
      {icon}
    </button>
  )

  return (
    <div className="mx-auto grid w-full max-w-lg grid-cols-7 gap-1.5">
      {['1', '2', '3', '4', '5'].map(digit)}
      <button type="button" onClick={onMute} aria-label="Note étouffée" className={`${key} bg-surface-3 text-[20px] text-text`}>
        ×
      </button>
      {arrow('up', 'Corde au-dessus', <ArrowUp size={20} />)}
      {['6', '7', '8', '9', '0'].map(digit)}
      <button type="button" onClick={onClear} aria-label="Effacer la note" className={`${key} bg-surface-3 text-text`}>
        <Delete size={20} />
      </button>
      {arrow('down', 'Corde en dessous', <ArrowDown size={20} />)}
      <div className="col-span-7 grid grid-cols-2 gap-1.5">
        {arrow('left', 'Pas précédent', <ArrowLeft size={20} />)}
        {arrow('right', 'Pas suivant', <ArrowRight size={20} />)}
      </div>
    </div>
  )
}
