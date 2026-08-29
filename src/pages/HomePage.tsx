import { Link } from 'react-router-dom'
import { Grid3x3, AudioWaveform, Triangle, ListMusic, BookOpen, Timer, ChevronRight } from 'lucide-react'
import { useAppSettings } from '../context/AppSettings'

const tiles = [
  { to: '/accords', title: 'Accords', desc: 'Toutes les positions, majeurs, mineurs, renversements', icon: Grid3x3 },
  { to: '/gammes', title: 'Gammes', desc: 'Modes, pentatoniques, positions sur le manche', icon: AudioWaveform },
  { to: '/triades', title: 'Triades', desc: 'Fondamentale, renversements, jeux de cordes', icon: Triangle },
  { to: '/tablature', title: 'Tablature', desc: 'Éditeur multi-mesures avec lecture audio', icon: ListMusic },
  { to: '/theorie', title: 'Théorie', desc: 'Comment se construisent accords et gammes', icon: BookOpen },
  { to: '/metronome', title: 'Métronome', desc: 'Tempo, rythmiques, tap tempo', icon: Timer },
]

export default function HomePage() {
  const { instrument } = useAppSettings()

  return (
    <div className="flex flex-col">
      <header className="px-5 pb-2 pt-8 landscape:pt-6">
        <p className="text-[12px] font-medium uppercase tracking-wider text-accent-strong">Zikof</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-text">
          Boîte à outils {instrument.label.toLowerCase()}
        </h1>
        <p className="mt-1.5 text-[13px] text-text-muted">
          Accords, gammes, triades, tablatures et théorie — au même endroit.
        </p>
      </header>

      <div className="flex-1 px-5 py-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 landscape:grid-cols-3">
          {tiles.map(({ to, title, desc, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex items-center gap-3.5 rounded-xl border border-border bg-surface px-4 py-4 transition-colors hover:border-border-strong hover:bg-surface-2"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-strong">
                <Icon size={19} strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-medium text-text">{title}</p>
                <p className="truncate text-[12px] text-text-muted">{desc}</p>
              </div>
              <ChevronRight size={16} className="shrink-0 text-text-faint group-hover:text-text-muted" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
