import { useRef, type KeyboardEvent, type PointerEvent } from 'react'

const SWEEP = 270
const START = -135

/** Potentiomètre d'ampli : on le tourne au doigt autour de son axe. */
export function Knob({
  value,
  min,
  max,
  onChange,
  label,
  className,
}: {
  value: number
  min: number
  max: number
  onChange: (v: number) => void
  label: string
  className?: string
}) {
  const last = useRef<number | null>(null)
  /** Valeur non arrondie, pour que les petits gestes s'accumulent. */
  const exact = useRef(value)
  const angle = START + ((value - min) / (max - min)) * SWEEP

  function pointerAngle(e: PointerEvent<SVGSVGElement>) {
    const m = e.currentTarget.getScreenCTM()
    return m ? (Math.atan2(e.clientY - m.f, e.clientX - m.e) * 180) / Math.PI : 0
  }

  function onPointerMove(e: PointerEvent<SVGSVGElement>) {
    if (last.current === null) return
    const a = pointerAngle(e)
    const delta = ((a - last.current + 540) % 360) - 180
    last.current = a
    exact.current = Math.min(max, Math.max(min, exact.current + (delta / SWEEP) * (max - min)))
    const next = Math.round(exact.current)
    if (next === value) return
    if (Math.floor(next / 10) !== Math.floor(value / 10)) navigator.vibrate?.(5)
    onChange(next)
  }

  function onKeyDown(e: KeyboardEvent) {
    const step = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key]
    if (!step) return
    e.preventDefault()
    onChange(Math.min(max, Math.max(min, value + step)))
  }

  const ticks = Array.from({ length: (max - min) / 10 + 1 }, (_, i) => min + i * 10)
  const release = () => {
    last.current = null
  }

  return (
    <svg
      viewBox="-120 -116 240 212"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      onKeyDown={onKeyDown}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        last.current = pointerAngle(e)
        exact.current = value
      }}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
      className={`cursor-grab touch-none active:cursor-grabbing ${className ?? ''}`}
    >
      <defs>
        <radialGradient id="knob-skirt" cx="0.4" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#4a403a" />
          <stop offset="0.6" stopColor="#211a17" />
          <stop offset="1" stopColor="#0c0807" />
        </radialGradient>
        <linearGradient id="knob-cap" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#f4efe4" />
          <stop offset="0.35" stopColor="#b9b1a2" />
          <stop offset="0.6" stopColor="#e6dfd0" />
          <stop offset="1" stopColor="#7d7568" />
        </linearGradient>
      </defs>
      {ticks.map((t) => {
        const a = START + ((t - min) / (max - min)) * SWEEP
        const major = (t - min) % 30 === 0
        const rad = ((a - 90) * Math.PI) / 180
        return (
          <g key={t}>
            <line
              transform={`rotate(${a})`}
              y1={-82}
              y2={major ? -94 : -89}
              stroke={t <= value ? 'var(--color-lamp)' : 'var(--color-border-strong)'}
              strokeWidth={major ? 3 : 2}
              strokeLinecap="round"
            />
            {major && (
              <text
                x={Math.cos(rad) * 107}
                y={Math.sin(rad) * 107 + 4.5}
                textAnchor="middle"
                fontSize="13"
                fontWeight={600}
                fill="var(--color-text-faint)"
              >
                {t}
              </text>
            )}
          </g>
        )
      })}
      <circle cy={5} r={72} fill="#000" opacity={0.5} />
      <circle r={70} fill="url(#knob-skirt)" />
      <g transform={`rotate(${angle})`}>
        {Array.from({ length: 36 }, (_, i) => (
          <line key={i} transform={`rotate(${i * 10})`} y1={-58} y2={-67} stroke="#000" strokeOpacity={0.55} strokeWidth={4} />
        ))}
        <rect x={-2.5} y={-68} width={5} height={26} rx={2} fill="var(--color-cream)" />
      </g>
      <circle r={41} fill="url(#knob-cap)" />
      <circle r={41} fill="none" stroke="#000" strokeOpacity={0.5} />
    </svg>
  )
}
