import { ArrowDown, ArrowUp } from 'lucide-react'
import type { StrumStep } from '../../lib/music/rhythms'

/** Coups de médiator d'une mesure, comptés « 1 et 2 et… » ; le pas joué s'allume. */
export function StrumPatternView({ steps, current = -1, size = 'lg' }: { steps: StrumStep[]; current?: number; size?: 'sm' | 'lg' }) {
  if (size === 'sm') {
    return (
      <span className="flex gap-0.5" aria-hidden="true">
        {steps.map((s, i) => (
          <span key={i} className="flex h-5 w-5 items-center justify-center">
            {s === 'D' && <ArrowDown size={17} strokeWidth={2.6} />}
            {s === 'U' && <ArrowUp size={17} strokeWidth={2.6} className="opacity-65" />}
            {s === '-' && <span className="h-1 w-1 rounded-full bg-current opacity-40" />}
          </span>
        ))}
      </span>
    )
  }
  return (
    <div className="flex gap-1.5" aria-hidden="true">
      {steps.map((s, i) => {
        const on = i === current
        return (
          <div key={i} className="min-w-0 flex-1 text-center">
            <div
              className={`flex h-12 items-center justify-center rounded ${
                on ? 'bg-lamp text-ink' : s === '-' ? 'bg-surface text-text-faint' : 'bg-surface-2 text-text'
              }`}
            >
              {s === 'D' && <ArrowDown size={28} strokeWidth={2.6} />}
              {s === 'U' && <ArrowUp size={28} strokeWidth={2.6} className={on ? '' : 'opacity-65'} />}
              {s === '-' && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
            </div>
            <span className={`mt-1 block text-[14px] font-semibold ${i % 2 === 0 ? 'text-text-muted' : 'text-text-faint'}`}>
              {i % 2 === 0 ? i / 2 + 1 : 'et'}
            </span>
          </div>
        )
      })}
    </div>
  )
}
