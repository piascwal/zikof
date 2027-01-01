import { NavLink } from 'react-router-dom'
import { AudioLines, BookOpen, Gauge, Grid3x3, House, ListMusic, Timer, Zap } from 'lucide-react'

interface Item {
  to: string
  label: string
  icon: typeof House
  /** Autres adresses qui appartiennent au même onglet. */
  also?: string[]
  /** Visible seulement dans le rail latéral, faute de place en bas d'un téléphone. */
  railOnly?: boolean
}

const items: Item[] = [
  { to: '/', label: 'Accueil', icon: House },
  { to: '/accords', label: 'Accords', icon: Grid3x3, also: ['/triades'] },
  { to: '/gammes', label: 'Gammes', icon: AudioLines },
  { to: '/jam', label: 'Jam', icon: Zap },
  { to: '/metronome', label: 'Tempo', icon: Timer, also: ['/rythmiques'] },
  { to: '/tablature', label: 'Tab', icon: ListMusic, railOnly: true },
  { to: '/theorie', label: 'Théorie', icon: BookOpen, railOnly: true },
  { to: '/accordeur', label: 'Accordeur', icon: Gauge, railOnly: true },
]

export function NavBar({ path }: { path: string }) {
  return (
    <nav
      aria-label="Navigation principale"
      className="order-last shrink-0 border-t border-border bg-surface safe-bottom landscape:order-first landscape:w-[84px] landscape:overflow-y-auto landscape:border-r landscape:border-t-0 landscape:safe-x no-scrollbar"
    >
      <ul className="mx-auto flex max-w-lg landscape:min-h-full landscape:flex-col landscape:justify-center">
        {items.map(({ to, label, icon: Icon, also, railOnly }) => {
          const active = path === to || (also?.includes(path) ?? false)
          return (
            <li key={to} className={`flex-1 landscape:flex-none ${railOnly ? 'hidden landscape:block' : ''}`}>
              <NavLink
                to={to}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-16 flex-col items-center justify-center gap-1 text-[13px] font-semibold transition-colors landscape:h-[52px] landscape:gap-0.5 ${
                  active ? 'text-text' : 'text-text-faint hover:text-text-muted'
                }`}
              >
                <span
                  className={`absolute left-1/2 top-0 h-[3px] w-10 -translate-x-1/2 bg-accent transition-opacity landscape:left-0 landscape:top-1/2 landscape:h-8 landscape:w-[3px] landscape:-translate-y-1/2 landscape:translate-x-0 ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                <Icon size={22} strokeWidth={active ? 2.4 : 1.9} className={active ? 'text-accent' : ''} />
                {label}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
