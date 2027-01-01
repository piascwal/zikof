/** Grille d'accords, quatre mesures par ligne comme sur une partition. */
export function Chart({
  bars,
  index,
  disabled,
  onSelect,
}: {
  bars: { label: string; roman?: string }[]
  index: number
  disabled?: boolean
  onSelect?: (i: number) => void
}) {
  const dense = bars.length > 4
  return (
    <ol className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.min(4, bars.length)}, minmax(0, 1fr))` }} aria-label="Grille d'accords">
      {bars.map((b, i) => (
        <li key={i}>
          <button
            type="button"
            aria-pressed={i === index}
            disabled={disabled}
            onClick={() => onSelect?.(i)}
            className={`flex w-full flex-col items-center justify-center rounded transition-colors ${dense ? 'h-11' : 'h-14'} ${
              i === index ? 'bg-lamp text-ink' : 'bg-surface-2 text-text'
            }`}
          >
            <span className="font-display text-[22px] font-extrabold leading-none">{b.label}</span>
            {b.roman && !dense && <span className={`mt-0.5 text-[13px] font-medium ${i === index ? '' : 'text-text-faint'}`}>{b.roman}</span>}
          </button>
        </li>
      ))}
    </ol>
  )
}
