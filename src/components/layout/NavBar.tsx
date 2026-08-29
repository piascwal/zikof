import { NavLink } from 'react-router-dom'
import { Grid3x3, AudioWaveform, Triangle, ListMusic, BookOpen, Timer } from 'lucide-react'

const items = [
  { to: '/accords', label: 'Accords', icon: Grid3x3 },
  { to: '/gammes', label: 'Gammes', icon: AudioWaveform },
  { to: '/triades', label: 'Triades', icon: Triangle },
  { to: '/tablature', label: 'Tab', icon: ListMusic },
  { to: '/theorie', label: 'Théorie', icon: BookOpen },
  { to: '/metronome', label: 'Métro', icon: Timer },
]

export function NavBar() {
  return (
    <nav
      className="
        order-last shrink-0 flex bg-surface/95 backdrop-blur border-border
        border-t safe-bottom safe-left safe-right
        landscape:order-first landscape:w-[68px] landscape:flex-col landscape:border-t-0 landscape:border-r
      "
    >
      <ul className="flex w-full landscape:flex-col landscape:h-full landscape:justify-center landscape:gap-1 landscape:py-4">
        {items.map(({ to, label, icon: Icon }) => (
          <li key={to} className="flex-1 landscape:flex-none">
            <NavLink
              to={to}
              className={({ isActive }) =>
                [
                  'flex flex-col items-center justify-center gap-1 py-2 landscape:py-2.5 text-[10px] font-medium transition-colors',
                  isActive ? 'text-accent-strong' : 'text-text-faint hover:text-text-muted',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} strokeWidth={isActive ? 2.25 : 1.75} />
                  <span className="landscape:hidden">{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
