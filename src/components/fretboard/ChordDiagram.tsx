import type { Frets } from '../../lib/music/chordShapes'

const NUM_ROWS = 4

export interface DiagramData {
  frets: Frets
  baseFret: number
  barre?: { fret: number; from: number; to: number }
}

export function ChordDiagram({
  voicing,
  size = 'md',
}: {
  voicing: DiagramData
  size?: 'sm' | 'md' | 'lg'
}) {
  const NUM_STRINGS = voicing.frets.length
  const W = 24 + NUM_STRINGS * 18
  const padTop = 22
  const padBottom = 10
  const padSide = 12
  const gridW = W - padSide * 2
  const stringGap = gridW / (NUM_STRINGS - 1)
  const rowH = 30
  const gridH = rowH * NUM_ROWS
  const H = padTop + gridH + padBottom

  const x = (i: number) => padSide + i * stringGap
  const yRow = (row: number) => padTop + row * rowH

  const isOpenPosition = voicing.baseFret === 1

  const relRow = (fret: number) => fret - voicing.baseFret + 1

  const dims: Record<string, string> = { sm: 'w-24', md: 'w-33', lg: 'w-40' }

  return (
    <div className={dims[size] ?? 'w-33'}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible">
        {/* markers: open / muted */}
        {voicing.frets.map((f, i) => {
          if (f === 'x') {
            return (
              <text
                key={i}
                x={x(i)}
                y={padTop - 9}
                textAnchor="middle"
                fontSize="10"
                fontWeight={600}
                fill="var(--color-text-faint)"
              >
                ×
              </text>
            )
          }
          if (f === 0) {
            return (
              <circle
                key={i}
                cx={x(i)}
                cy={padTop - 10}
                r={4}
                fill="none"
                stroke="var(--color-text-muted)"
                strokeWidth={1.4}
              />
            )
          }
          return null
        })}

        {/* nut or top border */}
        {isOpenPosition ? (
          <rect x={padSide} y={padTop} width={gridW} height={4} rx={1} fill="var(--color-border-strong)" />
        ) : (
          <line
            x1={padSide}
            y1={padTop}
            x2={padSide + gridW}
            y2={padTop}
            stroke="var(--color-border)"
            strokeWidth={1}
          />
        )}

        {/* fret lines */}
        {Array.from({ length: NUM_ROWS }, (_, r) => (
          <line
            key={r}
            x1={padSide}
            y1={yRow(r + 1)}
            x2={padSide + gridW}
            y2={yRow(r + 1)}
            stroke="var(--color-border)"
            strokeWidth={1}
          />
        ))}

        {/* strings */}
        {Array.from({ length: NUM_STRINGS }, (_, i) => (
          <line
            key={i}
            x1={x(i)}
            y1={padTop}
            x2={x(i)}
            y2={padTop + gridH}
            stroke="var(--color-string)"
            strokeWidth={1}
          />
        ))}

        {/* base fret label */}
        {!isOpenPosition && (
          <text
            x={padSide - 8}
            y={yRow(0.72)}
            textAnchor="end"
            fontSize="10.5"
            fontWeight={600}
            fill="var(--color-text-muted)"
          >
            {voicing.baseFret}fr
          </text>
        )}

        {/* barre */}
        {voicing.barre && (
          <rect
            x={x(voicing.barre.from) - 6.5}
            y={yRow(relRow(voicing.barre.fret) - 1) + rowH / 2 - 6.5}
            width={x(voicing.barre.to) - x(voicing.barre.from) + 13}
            height={13}
            rx={6.5}
            fill="var(--color-accent)"
            opacity={0.85}
          />
        )}

        {/* fretted notes */}
        {voicing.frets.map((f, i) => {
          if (f === 'x' || f === 0) return null
          const row = relRow(f as number)
          if (row < 1 || row > NUM_ROWS) return null
          return (
            <circle
              key={i}
              cx={x(i)}
              cy={yRow(row - 1) + rowH / 2}
              r={7}
              fill="var(--color-accent-strong)"
            />
          )
        })}
      </svg>
    </div>
  )
}
