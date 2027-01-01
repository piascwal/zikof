import { useEffect, useId, useRef } from 'react'
import { useAppSettings } from '../../context/AppSettings'
import { getAudioContext, pluckNote } from '../../lib/audio/engine'
import { stringNames, voicingMidis } from '../../lib/labels'
import { diagramRows, type DiagramData } from './diagram'
import { StringLine } from './StringLine'
import { stringGauge } from './stringGauge'
import { useStrumGesture, useVibration } from './useStrumGesture'

const W = 320
const TOP = 34
const ROW_H = 58
const SIDE = 44
const INLAYS = new Set([3, 5, 7, 9, 15, 17, 19, 21])

/**
 * Le manche en grand, cordes verticales, qu'on gratte au doigt. Incrémenter
 * `strumKey` fait vibrer les cordes quand l'accord est joué d'ailleurs.
 */
export function StrumBoard({
  voicing,
  labels,
  strumKey = 0,
  className,
}: {
  voicing: DiagramData
  /** Texte de chaque pastille (degré ou doigt), par corde. */
  labels?: (string | null)[]
  strumKey?: number
  className?: string
}) {
  const { instrument, naming } = useAppSettings()
  const id = useId()
  const { frets, baseFret, barre } = voicing
  const count = frets.length
  const rows = diagramRows(voicing)
  const gridH = rows * ROW_H
  const H = TOP + gridH + 30
  const side = count <= 4 ? 76 : SIDE
  const gap = (W - side * 2) / (count - 1)
  const xs = frets.map((_, i) => side + i * gap)
  const rowY = (fret: number) => TOP + (fret - baseFret + 0.5) * ROW_H
  const open = baseFret === 1
  const midis = voicingMidis(instrument.tuning, frets)
  const names = stringNames(instrument, naming)

  const [hits, hit] = useVibration(count)
  const gesture = useStrumGesture(xs, (i) => {
    const m = midis[i]
    if (m === null) return
    hit(i)
    pluckNote(m, getAudioContext().currentTime, 2.4, 0.75, i)
  })

  const fretsRef = useRef(frets)
  useEffect(() => {
    fretsRef.current = frets
  })
  useEffect(() => {
    if (strumKey === 0) return
    const timers = fretsRef.current.flatMap((f, i) => (f === 'x' ? [] : [window.setTimeout(() => hit(i), i * 18)]))
    return () => timers.forEach(window.clearTimeout)
  }, [strumKey, hit])

  const neckX = side - 20
  const neckW = W - neckX * 2

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Position : ${frets.map((f, i) => `${names[i]} ${f === 'x' ? 'muette' : f === 0 ? 'à vide' : `case ${f}`}`).join(', ')}`}
      className={`block cursor-pointer select-none ${className ?? ''}`}
      {...gesture}
    >
      <defs>
        <linearGradient id={`${id}w`} x1="0" x2="1">
          <stop offset="0" stopColor="#241310" />
          <stop offset="0.14" stopColor="#4a2a1f" />
          <stop offset="0.5" stopColor="#54301f" />
          <stop offset="0.86" stopColor="#452619" />
          <stop offset="1" stopColor="#20110e" />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f5f1e8" />
          <stop offset="0.45" stopColor="#a9a49a" />
          <stop offset="1" stopColor="#4d4944" />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={W} height={H} fill="transparent" />
      <rect x={neckX} y={TOP} width={neckW} height={gridH + 8} fill={`url(#${id}w)`} />
      {[0.12, 0.27, 0.41, 0.63, 0.78, 0.91].map((t, i) => (
        <path
          key={t}
          d={`M${neckX + neckW * t} ${TOP} q ${i % 2 ? 5 : -4} ${gridH * 0.5} ${i % 2 ? -2 : 3} ${gridH + 8}`}
          stroke="#1a0c08"
          strokeOpacity={0.45}
          strokeWidth={i % 3 === 0 ? 1.4 : 0.7}
          fill="none"
        />
      ))}

      {Array.from({ length: rows }, (_, r) => baseFret + r).map((f) => {
        const y = TOP + (f - baseFret + 1) * ROW_H
        const cy = rowY(f)
        const dots = f % 12 === 0 ? [W / 2 - gap, W / 2 + gap] : INLAYS.has(f) ? [W / 2] : []
        return (
          <g key={f}>
            {dots.map((cx) => (
              <circle key={cx} cx={cx} cy={cy} r={7} fill="#e9e2d2" opacity={0.55} />
            ))}
            <rect x={neckX} y={y - 2} width={neckW} height={4} fill={`url(#${id}f)`} />
            <text x={neckX - 10} y={cy + 5} textAnchor="end" fontSize="15" fontWeight={600} fill="var(--color-text-faint)">
              {f}
            </text>
          </g>
        )
      })}

      {open ? (
        <rect x={neckX} y={TOP - 7} width={neckW} height={9} rx={1.5} fill="#eee4cd" />
      ) : (
        <rect x={neckX} y={TOP - 2} width={neckW} height={4} fill={`url(#${id}f)`} />
      )}

      {xs.map((x, i) => {
        const g = stringGauge(i, count)
        return (
          <StringLine
            key={i}
            x={x}
            y1={open ? TOP - 7 : TOP - 10}
            y2={TOP + gridH + 8}
            width={g.width}
            wound={g.wound}
            hits={hits[i]}
            muted={frets[i] === 'x'}
          />
        )
      })}

      {xs.map((x, i) => (
        <g key={i}>
          {frets[i] === 'x' && (
            <path d={`M${x - 5} 10 l10 10 m0 -10 l-10 10`} stroke="var(--color-text-faint)" strokeWidth={2.4} strokeLinecap="round" />
          )}
          {frets[i] === 0 && (
            <>
              <circle cx={x} cy={14} r={11} fill="none" stroke="var(--color-accent)" strokeWidth={2} />
              <text x={x} y={18.5} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text)">
                {labels?.[i] ?? ''}
              </text>
            </>
          )}
          <text x={x} y={H - 5} textAnchor="middle" fontSize="13" fontWeight={500} fill="var(--color-text-faint)">
            {names[i]}
          </text>
        </g>
      ))}

      {barre && (
        <rect
          x={xs[barre.from] - 15}
          y={rowY(barre.fret) - 15}
          width={xs[barre.to] - xs[barre.from] + 30}
          height={30}
          rx={15}
          fill="var(--color-accent)"
          opacity={0.7}
        />
      )}
      {frets.map((f, i) => {
        if (f === 'x' || f === 0) return null
        return (
          <g key={i}>
            <circle cx={xs[i]} cy={rowY(f) + 1.5} r={16} fill="#000" opacity={0.4} />
            <circle cx={xs[i]} cy={rowY(f)} r={15.5} fill="var(--color-accent)" />
            <text x={xs[i]} y={rowY(f) + 5.5} textAnchor="middle" fontSize="15.5" fontWeight={700} fill="var(--color-on-accent)">
              {labels?.[i] ?? ''}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
