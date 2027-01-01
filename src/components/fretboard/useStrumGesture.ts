import { useCallback, useRef, useState, type PointerEvent } from 'react'

/**
 * Gratter des cordes verticales au doigt : toucher pince la corde la plus
 * proche, glisser pince chaque corde traversée.
 */
export function useStrumGesture(xs: number[], onPluck: (stringIndex: number) => void) {
  const last = useRef<number | null>(null)
  const gap = xs.length > 1 ? Math.abs(xs[1] - xs[0]) : 20

  function toX(e: PointerEvent<SVGSVGElement>): number {
    const m = e.currentTarget.getScreenCTM()
    return m ? (e.clientX - m.e) / m.a : 0
  }

  function pluck(i: number) {
    // Le navigateur refuse (et journalise) la vibration avant un premier vrai toucher.
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(6)
    onPluck(i)
  }

  return {
    onPointerDown(e: PointerEvent<SVGSVGElement>) {
      const x = toX(e)
      e.currentTarget.setPointerCapture(e.pointerId)
      last.current = x
      const nearest = xs.reduce((best, sx, i) => (Math.abs(sx - x) < Math.abs(xs[best] - x) ? i : best), 0)
      if (Math.abs(xs[nearest] - x) < gap * 0.4) pluck(nearest)
    },
    onPointerMove(e: PointerEvent<SVGSVGElement>) {
      if (last.current === null) return
      const from = last.current
      const x = toX(e)
      last.current = x
      const crossed = xs.map((sx, i) => ({ sx, i })).filter(({ sx }) => (from < sx && sx <= x) || (x <= sx && sx < from))
      if (x < from) crossed.reverse()
      crossed.forEach(({ i }) => pluck(i))
    },
    onPointerUp: () => {
      last.current = null
    },
    onPointerCancel: () => {
      last.current = null
    },
    style: { touchAction: 'pan-y' as const },
  }
}

/** Compteur par corde : chaque incrément relance l'animation de vibration. */
export function useVibration(count: number) {
  const [hits, setHits] = useState<number[]>(() => Array(count).fill(0))
  const hit = useCallback((i: number) => setHits((h) => h.map((n, j) => (j === i ? n + 1 : n))), [])
  return [hits, hit] as const
}
