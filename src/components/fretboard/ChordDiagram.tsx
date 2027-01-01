import { diagramRows, type DiagramData } from './diagram'

const GAP = 13
const ROW = 16
const TOP = 16
const LEFT = 20

/** Petit schéma d'accord, façon partition, pour les listes et aperçus. */
export function ChordDiagram({ voicing, className, numbers = false }: { voicing: DiagramData; className?: string; /** Écrit le doigt dans chaque pastille, si le schéma est affiché en grand. */ numbers?: boolean }) {
  const { frets, baseFret, barre } = voicing
  const rows = diagramRows(voicing)
  const gridW = GAP * (frets.length - 1)
  const W = LEFT + gridW + 10
  const H = TOP + rows * ROW + 4
  const x = (i: number) => LEFT + i * GAP
  const y = (fret: number) => TOP + (fret - baseFret + 0.5) * ROW

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} aria-hidden="true">
      {Array.from({ length: rows + 1 }, (_, r) => (
        <line key={r} x1={LEFT} x2={LEFT + gridW} y1={TOP + r * ROW} y2={TOP + r * ROW} stroke="currentColor" strokeOpacity={0.35} />
      ))}
      {frets.map((f, i) => (
        <g key={i}>
          <line x1={x(i)} x2={x(i)} y1={TOP} y2={TOP + rows * ROW} stroke="currentColor" strokeOpacity={0.55} />
          {f === 'x' && <path d={`M${x(i) - 2.6} 5 l5.2 5.2 m0 -5.2 l-5.2 5.2`} stroke="currentColor" strokeOpacity={0.7} strokeWidth={1.3} />}
          {f === 0 && <circle cx={x(i)} cy={7.6} r={3} fill="none" stroke="currentColor" strokeWidth={1.3} />}
        </g>
      ))}
      {baseFret === 1 ? (
        <rect x={LEFT - 0.5} y={TOP - 2.5} width={gridW + 1} height={3.5} fill="currentColor" />
      ) : (
        <text x={LEFT - 7} y={y(baseFret) + 4} textAnchor="end" fontSize="11" fontWeight={600} fill="currentColor">
          {baseFret}
        </text>
      )}
      {barre && (
        <rect
          x={x(barre.from) - 4.5}
          y={y(barre.fret) - 4.5}
          width={x(barre.to) - x(barre.from) + 9}
          height={9}
          rx={4.5}
          fill="var(--color-accent)"
        />
      )}
      {frets.map((f, i) => 
        f === 'x' || f === 0 ? null : (
          <g key={i}>
            <circle cx={x(i)} cy={y(f)} r={5} fill="var(--color-accent)" />
            {numbers && (
              <text x={x(i)} y={y(f) + 2.7} textAnchor="middle" fontSize="7.5" fontWeight={700} fill="var(--color-on-accent)">
                {voicing.fingers?.[i] ?? ''}
              </text>
            )}
          </g>
        ),
      )}
    </svg>
  )
}
