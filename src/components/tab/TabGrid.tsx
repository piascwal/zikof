import { useEffect, useRef } from 'react'
import { COLS_PER_MEASURE, type Measure } from '../../lib/tab/types'

const ROW_H = 30

export interface Selection {
  measure: number
  string: number
  col: number
}

/** Les mesures s'empilent comme sur une partition : chacune tient en largeur sur un téléphone. */
export function TabGrid({
  measures,
  stringLabels,
  selected,
  onSelect,
  playhead,
}: {
  measures: Measure[]
  stringLabels: string[]
  selected: Selection | null
  onSelect: (s: Selection) => void
  playhead: { measure: number; col: number } | null
}) {
  const current = useRef<HTMLDivElement>(null)
  const currentIndex = playhead?.measure ?? selected?.measure ?? -1
  useEffect(() => {
    if (currentIndex >= 0) current.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [currentIndex])

  const numStrings = stringLabels.length
  const rows = Array.from({ length: numStrings }, (_, i) => numStrings - 1 - i)

  return (
    <div className="grid gap-x-8 gap-y-5 landscape:grid-cols-2">
      {measures.map((measure, m) => (
        <div key={m} ref={m === currentIndex ? current : undefined} className="scroll-my-4">
          <div className="ml-7 flex text-[14px] font-semibold text-text-faint" aria-hidden="true">
            {[1, 2, 3, 4].map((beat) => (
              <span key={beat} className="flex-1 pl-1">
                {beat === 1 ? <span className="text-text-muted">Mesure {m + 1}</span> : beat}
              </span>
            ))}
          </div>
          <div className="flex">
            <div className="w-7 shrink-0">
              {rows.map((s) => (
                <div key={s} className="flex items-center text-[13px] font-medium text-text-faint" style={{ height: ROW_H }}>
                  {stringLabels[s]}
                </div>
              ))}
            </div>
            <div className="relative min-w-0 flex-1 border-x-2 border-border-strong">
              {[1, 2, 3].map((beat) => (
                <div key={beat} className="absolute inset-y-0 w-px bg-border" style={{ left: `${beat * 25}%` }} />
              ))}
              {playhead?.measure === m && (
                <div
                  className="pointer-events-none absolute inset-y-0 bg-lamp/35"
                  style={{ left: `${(playhead.col / COLS_PER_MEASURE) * 100}%`, width: `${100 / COLS_PER_MEASURE}%` }}
                />
              )}
              {rows.map((s) => (
                <div key={s} className="relative flex" style={{ height: ROW_H }}>
                  <div className="absolute inset-x-0 top-1/2 h-px bg-border-strong" />
                  {measure.cells[s].map((value, col) => {
                    const isSelected = selected?.measure === m && selected.string === s && selected.col === col
                    return (
                      <button
                        key={col}
                        type="button"
                        onClick={() => onSelect({ measure: m, string: s, col })}
                        aria-label={`Mesure ${m + 1}, corde ${stringLabels[s]}, pas ${col + 1}${value === null ? '' : value === 'x' ? ', étouffée' : `, case ${value}`}`}
                        aria-pressed={isSelected}
                        className="relative flex min-w-0 flex-1 items-center justify-center"
                      >
                        {isSelected && <span className="absolute inset-x-0 inset-y-0.5 rounded-sm bg-accent" />}
                        {value !== null && (
                          <span
                            className={`relative font-display text-[19px] font-extrabold leading-none tabular-nums ${
                              isSelected ? 'text-on-accent' : 'bg-bg px-px text-text'
                            }`}
                          >
                            {value === 'x' ? '×' : value}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
