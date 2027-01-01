/** Une corde verticale : filée (bronze, striée) dans les graves, acier lisse dans les aigus. */
export function StringLine({
  x,
  y1,
  y2,
  width,
  wound,
  hits = 0,
  muted = false,
}: {
  x: number
  y1: number
  y2: number
  width: number
  wound: boolean
  hits?: number
  muted?: boolean
}) {
  return (
    <g key={hits} className={hits > 0 ? 'string-v' : undefined} opacity={muted ? 0.35 : 1}>
      <line x1={x + width * 0.7} y1={y1} x2={x + width * 0.7} y2={y2} stroke="#000" strokeOpacity={0.45} strokeWidth={width} />
      <line x1={x} y1={y1} x2={x} y2={y2} stroke={wound ? '#b08a56' : '#d9d5cc'} strokeWidth={width} />
      {wound && (
        <line x1={x} y1={y1} x2={x} y2={y2} stroke="#6b4f2c" strokeWidth={width} strokeDasharray="0.8 1.2" opacity={0.7} />
      )}
      <line x1={x - width * 0.22} y1={y1} x2={x - width * 0.22} y2={y2} stroke="#fff" strokeOpacity={0.45} strokeWidth={width * 0.22} />
    </g>
  )
}
