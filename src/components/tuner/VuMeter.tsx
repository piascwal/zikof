/** Vumètre à aiguille : -50 à +50 cents, zone juste au centre. */
export function VuMeter({ cents, active, inTune }: { cents: number; active: boolean; inTune: boolean }) {
  const clamped = Math.max(-50, Math.min(50, cents))
  const angle = active ? clamped : -53
  const point = (c: number, r: number) => {
    const a = ((c - 90) * Math.PI) / 180
    return [160 + Math.cos(a) * r, 190 + Math.sin(a) * r] as const
  }
  const arc = (from: number, to: number, r: number) => {
    const [x1, y1] = point(from, r)
    const [x2, y2] = point(to, r)
    return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`
  }

  return (
    <svg viewBox="0 0 320 184" className="block w-full" aria-hidden="true">
      <defs>
        <radialGradient id="vu-face" cx="0.5" cy="1" r="1">
          <stop offset="0" stopColor={active ? '#ffe3a6' : '#d9ccb0'} />
          <stop offset="1" stopColor={active ? '#ecd9ae' : '#b9ad95'} />
        </radialGradient>
        <clipPath id="vu-clip">
          <rect x={8} y={8} width={304} height={168} rx={6} />
        </clipPath>
      </defs>
      <rect width={320} height={184} rx={12} fill="#060404" />
      <g clipPath="url(#vu-clip)">
        <rect x={8} y={8} width={304} height={168} fill="url(#vu-face)" />
        <path d={arc(-50, 50, 134)} fill="none" stroke="#1f1712" strokeWidth={2} />
        <path d={arc(-5, 5, 140)} fill="none" stroke={inTune ? '#1f8f5f' : '#5a7f5f'} strokeWidth={12} />
        {Array.from({ length: 21 }, (_, i) => -50 + i * 5).map((c) => {
          const major = c % 25 === 0
          const [x1, y1] = point(c, 134)
          const [x2, y2] = point(c, major ? 148 : 141)
          const [tx, ty] = point(c, 160)
          return (
            <g key={c}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1f1712" strokeWidth={major ? 3 : 1.5} />
              {major && (
                <text x={tx} y={ty + 5} textAnchor="middle" fontSize="15" fontWeight={700} fill="#1f1712">
                  {c > 0 ? `+${c}` : c}
                </text>
              )}
            </g>
          )
        })}
        <text x={56} y={165} textAnchor="middle" fontSize="15" fontWeight={600} fill="#1f1712">
          trop bas
        </text>
        <text x={264} y={165} textAnchor="middle" fontSize="15" fontWeight={600} fill="#1f1712">
          trop haut
        </text>
        <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: '160px 190px', transition: 'transform 0.16s ease-out' }}>
          <line x1={163} y1={192} x2={163} y2={48} stroke="#000" strokeOpacity={0.2} strokeWidth={3} />
          <line x1={160} y1={190} x2={160} y2={46} stroke="#c22a12" strokeWidth={3} />
        </g>
        <circle cx={160} cy={190} r={26} fill="#15100e" />
      </g>
    </svg>
  )
}
