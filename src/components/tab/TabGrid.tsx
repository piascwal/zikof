import { COLS_PER_MEASURE, type CellValue, type Measure } from '../../lib/tab/types'

const COL_W = 24
const ROW_H = 26

export interface Selection {
  measure: number
  string: number
  col: number
}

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
  const numStrings = stringLabels.length
  const gridH = ROW_H * numStrings

  return (
    <div className="w-full overflow-x-auto">
      <div className="flex">
        <div className="sticky left-0 z-20 flex shrink-0 flex-col bg-bg pr-2" style={{ width: 22 }}>
          {stringLabels.slice().reverse().map((label, i) => (
            <div
              key={i}
              className="flex items-center justify-center text-[10px] font-medium text-text-faint"
              style={{ height: ROW_H }}
            >
              {label}
            </div>
          ))}
        </div>

        <div className="flex">
          {measures.map((measure, mIdx) => (
            <div
              key={mIdx}
              className="relative shrink-0 border-r border-border"
              style={{ width: COL_W * COLS_PER_MEASURE, height: gridH }}
            >
              <div className="absolute -top-4 left-1 text-[10px] text-text-faint">{mIdx + 1}</div>

              {playhead?.measure === mIdx && (
                <div
                  className="pointer-events-none absolute inset-y-0 bg-accent-soft"
                  style={{ left: playhead.col * COL_W, width: COL_W }}
                />
              )}

              {Array.from({ length: numStrings }, (_, rowIdx) => {
                const stringIndex = numStrings - 1 - rowIdx
                return (
                  <div key={rowIdx} className="relative" style={{ height: ROW_H }}>
                    <div className="absolute inset-x-0 top-1/2 h-px bg-string" />
                    <div className="relative flex h-full">
                      {measure.cells[stringIndex].map((value, col) => {
                        const isSelected =
                          selected?.measure === mIdx && selected.string === stringIndex && selected.col === col
                        return (
                          <button
                            key={col}
                            onClick={() => onSelect({ measure: mIdx, string: stringIndex, col })}
                            className={[
                              'relative flex shrink-0 items-center justify-center border-l border-transparent',
                              col % 4 === 0 ? 'border-border' : '',
                            ].join(' ')}
                            style={{ width: COL_W, height: ROW_H }}
                          >
                            {isSelected && (
                              <span className="absolute inset-0.5 rounded-sm ring-1 ring-accent-strong" />
                            )}
                            {value !== null && (
                              <span
                                className={[
                                  'relative z-10 rounded-sm bg-bg px-[3px] text-[11px] font-semibold tabular-nums',
                                  value === 'x' ? 'text-text-faint' : 'text-accent-strong',
                                ].join(' ')}
                              >
                                {formatCell(value)}
                              </span>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function formatCell(v: CellValue): string {
  if (v === null) return ''
  return v === 'x' ? '×' : String(v)
}
