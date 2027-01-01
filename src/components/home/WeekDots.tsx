import { Check } from 'lucide-react'
import { practiceDays, today, weekOf } from '../../lib/course/progress'

const INITIALS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

/** Les jours où l'on a joué cette semaine. Se remplit tout seul. */
export function WeekDots() {
  const now = today()
  const played = practiceDays()
  const week = weekOf(now)
  const count = week.filter((d) => played.includes(d)).length
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-[15px] leading-tight text-text-muted">
        Cette semaine
        <span className="block font-semibold text-text">{count === 0 ? 'Pas encore joué' : `${count} ${count > 1 ? 'jours' : 'jour'} de jeu`}</span>
      </p>
      <ol className="flex gap-1" aria-hidden="true">
        {week.map((d, i) => {
          const on = played.includes(d)
          return (
            <li
              key={d}
              className={`flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-semibold ${
                on ? 'bg-lamp text-ink' : d === now ? 'border-2 border-lamp text-text' : 'bg-surface-2 text-text-faint'
              }`}
            >
              {on ? <Check size={16} strokeWidth={3} /> : INITIALS[i]}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
