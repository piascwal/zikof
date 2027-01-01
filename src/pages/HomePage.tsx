import { Link } from 'react-router-dom'
import { BookOpen, Check, ChevronRight, ListMusic, Triangle, type LucideIcon } from 'lucide-react'
import { OpenStrings } from '../components/home/OpenStrings'
import { PageHeader } from '../components/layout/PageHeader'
import { SectionTitle } from '../components/ui/Controls'
import { useAppSettings } from '../context/AppSettings'
import { remember, usePersistentState } from '../hooks/usePersistentState'
import { setlistFor, today } from '../lib/setlist'

const TOOLS: { to: string; title: string; detail: string; icon: LucideIcon }[] = [
  { to: '/tablature', title: 'Tablature', detail: 'Écris un riff et écoute-le', icon: ListMusic },
  { to: '/triades', title: 'Triades', detail: 'Trois notes, trois cordes, partout sur le manche', icon: Triangle },
  { to: '/theorie', title: 'Théorie', detail: 'Intervalles, accords, gammes et tonalités', icon: BookOpen },
]

export default function HomePage() {
  const { instrument, naming } = useAppSettings()
  const day = today()
  const [progress, setProgress] = usePersistentState<{ day: number; done: string[] }>('setlist', { day, done: [] })
  const done = progress.day === day ? progress.done : []
  const items = setlistFor(day, naming)

  function toggle(id: string) {
    setProgress({ day, done: done.includes(id) ? done.filter((d) => d !== id) : [...done, id] })
  }

  return (
    <>
      <PageHeader title={instrument.label} />
      <div className="mx-auto grid w-full max-w-5xl gap-x-10 gap-y-7 pb-8 sm:px-4 landscape:grid-cols-2">
        <div>
          <OpenStrings />
          <p className="px-4 pt-3 text-center text-[16px] text-text-muted">Glisse le doigt sur les cordes.</p>
        </div>

        <section className="px-4 sm:px-0">
          <div className="flex items-baseline justify-between">
            <SectionTitle>Setlist du jour</SectionTitle>
            <p className="text-[15px] font-medium text-text-muted">
              {done.length === items.length ? 'Terminée, bien joué' : `${done.length} sur ${items.length}`}
            </p>
          </div>
          <ol className="mt-3 overflow-hidden rounded-md bg-cream text-ink">
            {items.map((item, i) => {
              const checked = done.includes(item.id)
              return (
                <li key={item.id} className="flex items-stretch border-b border-ink/15 last:border-0">
                  <Link
                    to={item.to}
                    onClick={() => Object.entries(item.prepare).forEach(([k, v]) => remember(k, v))}
                    className="flex min-h-[68px] min-w-0 flex-1 items-center gap-3 py-2 pl-4"
                  >
                    <span className="w-5 shrink-0 font-display text-[28px] font-black leading-none">{i + 1}</span>
                    <span className="min-w-0">
                      <span className={`block text-[17px] font-bold leading-tight ${checked ? 'line-through opacity-60' : ''}`}>{item.title}</span>
                      <span className="text-[14px] text-ink/75">{item.detail}</span>
                    </span>
                  </Link>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    aria-label={`${item.title} : fait`}
                    onClick={() => toggle(item.id)}
                    className="flex w-16 shrink-0 items-center justify-center"
                  >
                    <span className={`flex h-8 w-8 items-center justify-center rounded border-2 border-ink ${checked ? 'bg-ink text-cream' : ''}`}>
                      {checked && <Check size={20} strokeWidth={3} />}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </section>

        <section className="px-4 landscape:col-span-2 sm:px-0">
          <SectionTitle>Pour aller plus loin</SectionTitle>
          <ul className="mt-1 gap-x-10 landscape:grid landscape:grid-cols-3">
            {TOOLS.map(({ to, title, detail, icon: Icon }) => (
              <li key={to} className="border-b border-border last:border-0">
                <Link to={to} className="flex min-h-[72px] items-center gap-4 py-2">
                  <Icon size={24} className="shrink-0 text-accent" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] font-semibold leading-tight">{title}</span>
                    <span className="text-[15px] text-text-muted">{detail}</span>
                  </span>
                  <ChevronRight size={20} className="shrink-0 text-text-faint" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
