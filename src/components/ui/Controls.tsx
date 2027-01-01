import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Minus, Pause, Play, Plus } from 'lucide-react'

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ')

export function IconButton({ label, className, ...rest }: { label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        'flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-surface-2 text-text-muted transition-colors hover:bg-surface-3 hover:text-text active:bg-surface-3 disabled:opacity-35',
        className,
      )}
      {...rest}
    />
  )
}

export function Button({
  variant = 'quiet',
  className,
  ...rest
}: { variant?: 'primary' | 'quiet' } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex h-12 items-center justify-center gap-2 rounded-md px-5 text-[15px] font-semibold transition-[background-color,transform] active:scale-[0.98] disabled:opacity-35',
        variant === 'primary'
          ? 'bg-accent text-on-accent hover:bg-accent-strong'
          : 'bg-surface-2 text-text hover:bg-surface-3',
        className,
      )}
      {...rest}
    />
  )
}

/** Gros bouton lecture/arrêt. */
export function PlayButton({
  playing,
  onClick,
  size = 64,
  label = 'Lecture',
}: {
  playing: boolean
  onClick: () => void
  size?: number
  label?: string
}) {
  const Icon = playing ? Pause : Play
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={playing ? 'Arrêter' : label}
      className="flex shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition-transform active:scale-95"
      style={{ width: size, height: size }}
    >
      <Icon size={size * 0.42} fill="currentColor" strokeWidth={1.5} className={playing ? '' : 'translate-x-[6%]'} />
    </button>
  )
}

export interface Option<T extends string | number> {
  id: T
  label: ReactNode
}

/** Choix exclusif entre 2 à 4 options, toutes visibles. */
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string
  options: readonly Option<T>[]
  value: T
  onChange: (v: T) => void
  className?: string
}) {
  return (
    <div role="group" aria-label={label} className={cx('flex rounded-md bg-surface-2 p-1', className)}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
          className={cx(
            'min-h-10 min-w-0 flex-1 rounded px-2 text-[14px] font-semibold leading-tight transition-colors',
            o.id === value ? 'bg-cream text-ink' : 'text-text-muted hover:text-text',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Rangée défilante, pour les listes trop longues pour tenir à l'écran. */
export function ChipRow<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly Option<T>[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 [mask-image:linear-gradient(to_right,transparent,#000_16px,#000_calc(100%-40px),transparent)]"
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === value}
          ref={o.id === value ? revealChip : undefined}
          onClick={() => onChange(o.id)}
          className={cx(
            'h-11 shrink-0 whitespace-nowrap rounded-md px-4 text-[15px] font-semibold transition-colors last:mr-6',
            o.id === value ? 'bg-cream text-ink' : 'bg-surface-2 text-text-muted hover:bg-surface-3 hover:text-text',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Ramène la puce active dans la zone visible sans faire défiler la page. */
function revealChip(el: HTMLButtonElement | null) {
  const row = el?.parentElement
  if (!el || !row) return
  const left = el.offsetLeft - row.offsetLeft
  if (left < row.scrollLeft + 16 || left + el.offsetWidth > row.scrollLeft + row.clientWidth - 40) {
    row.scrollLeft = left - 48
  }
}

export function TempoStepper({
  bpm,
  onChange,
  step = 5,
}: {
  bpm: number
  onChange: (bpm: number) => void
  step?: number
}) {
  return (
    <div className="flex items-center rounded-md bg-surface-2" role="group" aria-label="Tempo">
      <IconButton label="Ralentir" className="bg-transparent" onClick={() => onChange(bpm - step)}>
        <Minus size={18} />
      </IconButton>
      <span className="w-14 text-center leading-none">
        <span className="block font-display text-[22px] font-bold tabular-nums">{bpm}</span>
        <span className="text-[12px] text-text-faint">bpm</span>
      </span>
      <IconButton label="Accélérer" className="bg-transparent" onClick={() => onChange(bpm + step)}>
        <Plus size={18} />
      </IconButton>
    </div>
  )
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="font-display text-[24px] font-bold leading-tight text-text">{children}</h2>
}
