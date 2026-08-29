export interface FretboardNote {
  stringIndex: number
  fret: number
  label: string
  isRoot: boolean
}

const SINGLE_MARKERS = new Set([3, 5, 7, 9, 15, 17, 19, 21])
const DOUBLE_MARKERS = new Set([12, 24])

export function Fretboard({
  startFret,
  endFret,
  notes,
  stringLabels,
  onNoteClick,
  activeNoteKey,
}: {
  startFret: number
  endFret: number
  notes: FretboardNote[]
  stringLabels: string[]
  onNoteClick?: (n: FretboardNote) => void
  activeNoteKey?: string
}) {
  const NUM_STRINGS = stringLabels.length
  const fretCount = endFret - startFret + 1
  const fretW = 56
  const padX = 28
  const padTop = 14
  const stringGap = 26
  const gridH = stringGap * (NUM_STRINGS - 1)
  const gridW = fretW * fretCount
  const W = padX * 2 + gridW
  const H = padTop + gridH + 26

  const x = (fret: number) => padX + (fret - startFret + 0.5) * fretW
  const xLine = (fret: number) => padX + (fret - startFret) * fretW
  const y = (stringIndex: number) => padTop + (NUM_STRINGS - 1 - stringIndex) * stringGap

  const key = (n: { stringIndex: number; fret: number }) => `${n.stringIndex}-${n.fret}`
  const notesByKey = new Map(notes.map((n) => [key(n), n]))

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto"
        style={{ minWidth: Math.min(W, 900), width: '100%' }}
      >
        {/* fret markers (inlays) */}
        {Array.from({ length: fretCount }, (_, i) => startFret + i).map((f) => {
          if (f === 0) return null
          const cx = xLine(f) - fretW / 2
          const cy = padTop + gridH / 2
          if (DOUBLE_MARKERS.has(f)) {
            return (
              <g key={f}>
                <circle cx={cx} cy={cy - stringGap} r={4} fill="var(--color-surface-3)" />
                <circle cx={cx} cy={cy + stringGap} r={4} fill="var(--color-surface-3)" />
              </g>
            )
          }
          if (SINGLE_MARKERS.has(f)) {
            return <circle key={f} cx={cx} cy={cy} r={4} fill="var(--color-surface-3)" />
          }
          return null
        })}

        {/* frets (vertical lines) */}
        {Array.from({ length: fretCount + 1 }, (_, i) => startFret + i).map((f) => (
          <line
            key={f}
            x1={xLine(f)}
            y1={padTop}
            x2={xLine(f)}
            y2={padTop + gridH}
            stroke="var(--color-border)"
            strokeWidth={f === 0 && startFret === 0 ? 5 : 1}
          />
        ))}

        {/* strings (horizontal lines), thicker for lower strings */}
        {Array.from({ length: NUM_STRINGS }, (_, i) => (
          <line
            key={i}
            x1={padX}
            y1={y(i)}
            x2={padX + gridW}
            y2={y(i)}
            stroke="var(--color-string)"
            strokeWidth={0.75 + (NUM_STRINGS - i) * 0.22}
          />
        ))}

        {/* string labels */}
        {stringLabels.map((label, i) => (
          <text
            key={i}
            x={padX - 12}
            y={y(i) + 3.5}
            textAnchor="end"
            fontSize="9.5"
            fill="var(--color-text-faint)"
          >
            {label}
          </text>
        ))}

        {/* fret number labels */}
        {Array.from({ length: fretCount }, (_, i) => startFret + i).map((f) => (
          <text
            key={f}
            x={x(f)}
            y={padTop + gridH + 18}
            textAnchor="middle"
            fontSize="10"
            fill="var(--color-text-faint)"
          >
            {f}
          </text>
        ))}

        {/* notes */}
        {notes.map((n) => {
          const k = key(n)
          if (notesByKey.get(k) !== n) return null
          const isActive = activeNoteKey === k
          return (
            <g
              key={k}
              onClick={() => onNoteClick?.(n)}
              className={onNoteClick ? 'cursor-pointer' : ''}
            >
              <circle
                cx={x(n.fret)}
                cy={y(n.stringIndex)}
                r={isActive ? 10.5 : 9}
                fill={n.isRoot ? 'var(--color-accent-strong)' : 'var(--color-surface-3)'}
                stroke={n.isRoot ? 'transparent' : 'var(--color-border-strong)'}
                strokeWidth={1}
              />
              <text
                x={x(n.fret)}
                y={y(n.stringIndex) + 3.2}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight={600}
                fill={n.isRoot ? '#0a0c11' : 'var(--color-text-muted)'}
              >
                {n.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
