import { useEffect, useId, useRef } from 'react'
import { stringGauge } from './stringGauge'

export interface FretboardNote {
  stringIndex: number
  fret: number
  label: string
  isRoot: boolean
}

const INLAYS = new Set([3, 5, 7, 9, 15, 17, 19, 21])
const FRET_W = 62
const GAP = 36
const TOP = 24
const LEFT = 34
/** Largeur laissée aux cordes à vide, à gauche du sillet. */
const OPEN_W = 46

/** Manche à l'horizontale, corde grave en bas comme sur une tablature. */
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
  /** Note en train de sonner, au format `corde-case`. */
  activeNoteKey?: string
}) {
  const id = useId()
  const scroller = useRef<HTMLDivElement>(null)
  const count = stringLabels.length
  const hasOpen = startFret === 0
  const first = Math.max(1, startFret)
  const fretCount = endFret - first + 1
  const neckX = LEFT + (hasOpen ? OPEN_W : 6)
  const neckW = FRET_W * fretCount
  const gridH = GAP * (count - 1)
  const boardY = TOP - 18
  const boardH = gridH + 36
  const W = neckX + neckW + 12
  const H = boardY + boardH + 28
  const scrolls = fretCount > 7

  const x = (fret: number) => (fret === 0 ? neckX - OPEN_W / 2 : neckX + (fret - first + 0.5) * FRET_W)
  const y = (s: number) => TOP + (count - 1 - s) * GAP
  const frets = Array.from({ length: fretCount }, (_, i) => first + i)

  // Sur le manche complet, suit la note jouée.
  const activeFret = activeNoteKey ? Number(activeNoteKey.split('-')[1]) : null
  useEffect(() => {
    const el = scroller.current
    if (!el || activeFret === null || !scrolls) return
    const px = (activeFret - first + 0.5) * FRET_W + neckX
    if (px < el.scrollLeft + 60 || px > el.scrollLeft + el.clientWidth - 60) {
      el.scrollTo({ left: px - el.clientWidth / 2, behavior: 'smooth' })
    }
  }, [activeFret, scrolls, first, neckX])

  return (
    <div ref={scroller} className="no-scrollbar overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block" style={scrolls ? { width: W, minWidth: W } : { width: '100%', maxWidth: W * 1.5 }}>
        <defs>
          <linearGradient id={`${id}w`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#2a1611" />
            <stop offset="0.15" stopColor="#4a2a1f" />
            <stop offset="0.5" stopColor="#54301f" />
            <stop offset="1" stopColor="#23120e" />
          </linearGradient>
          <linearGradient id={`${id}f`} x1="0" x2="1">
            <stop offset="0" stopColor="#f5f1e8" />
            <stop offset="0.5" stopColor="#a9a49a" />
            <stop offset="1" stopColor="#4d4944" />
          </linearGradient>
        </defs>

        <rect x={neckX} y={boardY} width={neckW + 12} height={boardH} fill={`url(#${id}w)`} />
        {[0.16, 0.34, 0.57, 0.81].map((t, i) => (
          <path
            key={t}
            d={`M${neckX} ${boardY + boardH * t} q ${neckW / 2} ${i % 2 ? 7 : -6} ${neckW + 12} ${i % 2 ? -2 : 3}`}
            stroke="#1a0c08"
            strokeOpacity={0.5}
            fill="none"
          />
        ))}

        {frets.map((f) => {
          const dots = f % 12 === 0 ? [TOP + gridH / 2 - GAP, TOP + gridH / 2 + GAP] : INLAYS.has(f) ? [TOP + gridH / 2] : []
          return (
            <g key={f}>
              {dots.map((cy) => (
                <circle key={cy} cx={x(f)} cy={cy} r={6.5} fill="#e9e2d2" opacity={0.55} />
              ))}
              <rect x={neckX + (f - first + 1) * FRET_W - 2} y={boardY} width={4} height={boardH} fill={`url(#${id}f)`} />
              <text x={x(f)} y={H - 6} textAnchor="middle" fontSize="14" fontWeight={600} fill="var(--color-text-faint)">
                {f}
              </text>
            </g>
          )
        })}
        <rect x={neckX - (hasOpen ? 7 : 2)} y={boardY} width={hasOpen ? 8 : 4} height={boardH} fill={hasOpen ? '#eee4cd' : `url(#${id}f)`} />

        {stringLabels.map((label, i) => {
          const g = stringGauge(i, count)
          const from = hasOpen ? LEFT : neckX
          return (
            <g key={i}>
              <line x1={from} x2={W} y1={y(i) + g.width * 0.7} y2={y(i) + g.width * 0.7} stroke="#000" strokeOpacity={0.45} strokeWidth={g.width} />
              <line x1={from} x2={W} y1={y(i)} y2={y(i)} stroke={g.wound ? '#b08a56' : '#d9d5cc'} strokeWidth={g.width} />
              <text x={LEFT - 10} y={y(i) + 5} textAnchor="end" fontSize="14" fontWeight={500} fill="var(--color-text-faint)">
                {label}
              </text>
            </g>
          )
        })}

        {notes.map((n) => {
          const k = `${n.stringIndex}-${n.fret}`
          const active = activeNoteKey === k
          const fill = active ? 'var(--color-lamp)' : n.isRoot ? 'var(--color-accent)' : 'var(--color-cream)'
          return (
            <g
              key={k}
              onClick={() => onNoteClick?.(n)}
              role={onNoteClick ? 'button' : undefined}
              aria-label={`${n.label}, corde ${stringLabels[n.stringIndex]}, case ${n.fret}`}
              className={onNoteClick ? 'cursor-pointer' : ''}
            >
              <rect x={x(n.fret) - 20} y={y(n.stringIndex) - GAP / 2} width={40} height={GAP} fill="transparent" />
              {active && <circle cx={x(n.fret)} cy={y(n.stringIndex)} r={21} fill="var(--color-lamp)" opacity={0.35} />}
              <circle cx={x(n.fret)} cy={y(n.stringIndex)} r={15} fill={fill} stroke="#150b08" strokeWidth={1.5} />
              <text
                x={x(n.fret)}
                y={y(n.stringIndex) + 5}
                textAnchor="middle"
                fontSize={n.label.length > 3 ? 11.5 : 14}
                fontWeight={700}
                fill={n.isRoot && !active ? 'var(--color-on-accent)' : 'var(--color-ink)'}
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
