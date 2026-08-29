import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Delete, VolumeX } from 'lucide-react'

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']

export function FretKeypad({
  disabled,
  onDigit,
  onClear,
  onMute,
  onMove,
}: {
  disabled: boolean
  onDigit: (d: string) => void
  onClear: () => void
  onMute: () => void
  onMove: (dir: 'left' | 'right' | 'up' | 'down') => void
}) {
  return (
    <div className="border-t border-border bg-surface px-3 py-3">
      <div className="mx-auto flex max-w-md items-stretch gap-2.5">
        <div className="grid flex-1 grid-cols-5 gap-1.5">
          {DIGITS.map((d) => (
            <button
              key={d}
              disabled={disabled}
              onClick={() => onDigit(d)}
              className="rounded-md bg-surface-2 py-2.5 text-[14px] font-medium text-text transition-colors hover:bg-surface-3 disabled:opacity-40"
            >
              {d}
            </button>
          ))}
        </div>

        <div className="grid w-[104px] shrink-0 grid-cols-2 grid-rows-3 gap-1.5">
          <button
            disabled={disabled}
            onClick={onMute}
            title="Corde étouffée"
            className="col-span-2 flex items-center justify-center gap-1 rounded-md bg-surface-2 text-[11px] font-medium text-text-muted hover:bg-surface-3 disabled:opacity-40"
          >
            <VolumeX size={13} /> Muet
          </button>
          <button
            disabled={disabled}
            onClick={onClear}
            title="Effacer"
            className="col-span-2 flex items-center justify-center gap-1 rounded-md bg-surface-2 text-[11px] font-medium text-text-muted hover:bg-surface-3 disabled:opacity-40"
          >
            <Delete size={13} /> Effacer
          </button>
          <button onClick={() => onMove('up')} className="flex items-center justify-center rounded-md bg-surface-2 text-text-muted hover:bg-surface-3">
            <ChevronUp size={15} />
          </button>
          <button onClick={() => onMove('down')} className="flex items-center justify-center rounded-md bg-surface-2 text-text-muted hover:bg-surface-3">
            <ChevronDown size={15} />
          </button>
          <button onClick={() => onMove('left')} className="flex items-center justify-center rounded-md bg-surface-2 text-text-muted hover:bg-surface-3">
            <ChevronLeft size={15} />
          </button>
          <button onClick={() => onMove('right')} className="flex items-center justify-center rounded-md bg-surface-2 text-text-muted hover:bg-surface-3">
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}
