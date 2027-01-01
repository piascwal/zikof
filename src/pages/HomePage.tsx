import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Check, ChevronRight, ListMusic, Triangle, type LucideIcon } from 'lucide-react'
import { OpenStrings } from '../components/home/OpenStrings'
import { WeekDots } from '../components/home/WeekDots'
import { PageHeader } from '../components/layout/PageHeader'
import { SectionTitle, Segmented } from '../components/ui/Controls'
import { useAppSettings } from '../context/AppSettings'
import { courseFor, lessonsFor } from '../lib/course/lessons'
import { loadProgress } from '../lib/course/progress'
import { INSTRUMENT_LIST } from '../lib/instruments'

const TOOLS: { to: string; title: string; detail: string; icon: LucideIcon }[] = [
  { to: '/tablature', title: 'Tablature', detail: 'Écris un riff et écoute-le', icon: ListMusic },
  { to: '/triades', title: 'Triades', detail: 'Trois notes, trois cordes, partout sur le manche', icon: Triangle },
  { to: '/theorie', title: 'Théorie', detail: 'Intervalles, accords, gammes et tonalités', icon: BookOpen },
]

export default function HomePage() {
  const { instrument, setInstrumentId } = useAppSettings()
  const { done, current } = loadProgress(instrument.id)
  const lessons = lessonsFor(instrument.id)
  const next = lessons.find((l) => l.id === current?.id) ?? lessons.find((l) => !done.includes(l.id))
  const resuming = next !== undefined && next.id === current?.id && current.step > 0

  return (
    <>
      <PageHeader
        title="Zikof"
        lead={<Segmented label="Instrument" options={INSTRUMENT_LIST} value={instrument.id} onChange={setInstrumentId} className="max-w-[240px]" />}
      />
      <div className="mx-auto grid w-full max-w-5xl content-start gap-x-10 gap-y-6 pb-8 sm:px-4 landscape:grid-cols-2">
        <div className="flex flex-col gap-5">
          <OpenStrings />
          <div className="flex flex-col gap-5 px-4 sm:px-0">
            <Link to={next ? `/lecon/${next.id}` : '/jam'} className="block rounded-md bg-cream p-4 text-ink transition-transform active:scale-[0.99]">
              <span className="block text-[15px] font-semibold text-ink/75">
                {!next
                  ? 'Parcours terminé'
                  : resuming
                    ? `Leçon ${lessons.indexOf(next) + 1}, étape ${current.step + 1} sur ${next.steps.length}`
                    : `Leçon ${lessons.indexOf(next) + 1} sur ${lessons.length}`}
              </span>
              <span className="mt-1 block font-display text-[32px] font-black leading-none">{next ? next.title : 'Joue avec le groupe'}</span>
              <span className="mt-1.5 block text-[16px] leading-snug">{next ? next.goal : 'Choisis un morceau et une tonalité dans le Jam.'}</span>
              <span className="mt-4 flex h-12 items-center justify-center gap-2 rounded-md bg-accent text-[16px] font-bold text-on-accent">
                {!next ? 'Ouvrir le Jam' : resuming ? 'Reprendre' : 'Commencer'} <ArrowRight size={20} />
              </span>
            </Link>
            <WeekDots />
          </div>
        </div>

        <section className="px-4 sm:px-0">
          <div className="flex items-baseline justify-between">
            <SectionTitle>Parcours</SectionTitle>
            <p className="text-[15px] font-medium text-text-muted">
              {lessons.filter((l) => done.includes(l.id)).length} sur {lessons.length}
            </p>
          </div>
          {courseFor(instrument.id).map((level) => (
            <div key={level.title} className="mt-3">
              <h3 className="text-[15px] font-semibold text-text-muted">{level.title}</h3>
              <ol className="mt-1">
                {level.lessons.map((lesson) => {
                  const finished = done.includes(lesson.id)
                  const active = lesson === next
                  return (
                    <li key={lesson.id} className="border-b border-border last:border-0">
                      <Link to={`/lecon/${lesson.id}`} className="flex min-h-14 items-center gap-3 py-1.5">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-[19px] font-extrabold ${
                            finished ? 'bg-accent-soft text-accent-strong' : active ? 'bg-accent text-on-accent' : 'bg-surface-2 text-text-muted'
                          }`}
                        >
                          {finished ? <Check size={19} strokeWidth={3} aria-label="Terminée" /> : lessons.indexOf(lesson) + 1}
                        </span>
                        <span className={`min-w-0 flex-1 text-[17px] font-semibold leading-tight ${finished ? 'text-text-muted' : ''}`}>{lesson.title}</span>
                        <ChevronRight size={20} className="shrink-0 text-text-faint" />
                      </Link>
                    </li>
                  )
                })}
              </ol>
            </div>
          ))}
        </section>

        <section className="px-4 landscape:col-span-2 sm:px-0">
          <SectionTitle>Outils</SectionTitle>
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
