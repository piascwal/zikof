import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Play } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { ChordStackDiagram } from '../components/theory/ChordStackDiagram'
import { IntervalRuler } from '../components/theory/IntervalRuler'
import { ChipRow, IconButton, SectionTitle, Segmented } from '../components/ui/Controls'
import { RootPicker } from '../components/ui/RootPicker'
import { useAppSettings } from '../context/AppSettings'
import { isRoot, remember, usePersistentState } from '../hooks/usePersistentState'
import { playChordMidis } from '../lib/audio/engine'
import { degreesOf, spaced } from '../lib/labels'
import { CHORD_QUALITIES, chordLabel } from '../lib/music/chords'
import { noteName, pc } from '../lib/music/notes'
import { SCALE_MODES } from '../lib/music/scales'
import { INTERVALS, MAJOR_SCALE_DEGREES, PROGRESSIONS, formatStep, stepsBetween } from '../lib/music/theory'
import { TRIAD_QUALITIES } from '../lib/music/triads'

const TABS = [
  { id: 'intervals', label: 'Intervalles' },
  { id: 'chords', label: 'Accords' },
  { id: 'scales', label: 'Gammes' },
  { id: 'key', label: 'Tonalité' },
] as const
type TabId = (typeof TABS)[number]['id']

const BASE = 48 // Do2 : registre médium de la guitare
const QUALITY_LABEL = { maj: 'Majeur', min: 'Mineur', dim: 'Diminué' }

const playFrom = (root: number, intervals: number[], gap: number) => playChordMidis(intervals.map((iv) => BASE + root + iv), gap)

export default function TheoryPage() {
  const { naming } = useAppSettings()
  const [root, setRoot] = usePersistentState<number>('theory-root', 0, isRoot)
  const [tab, setTab] = usePersistentState<TabId>('theory-tab', 'intervals', (id) => TABS.some((t) => t.id === id))

  return (
    <>
      <PageHeader title="Théorie" back />
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 pb-8">
        <Segmented label="Chapitre" options={TABS} value={tab} onChange={setTab} />
        <RootPicker root={root} onChange={setRoot} label={tab === 'key' ? 'Tonalité' : 'Fondamentale'} />
        {tab === 'intervals' && <Intervals root={root} />}
        {tab === 'chords' && <Chords root={root} />}
        {tab === 'scales' && <Scales root={root} naming={naming} />}
        {tab === 'key' && <Key root={root} />}
      </div>
    </>
  )
}

function Intro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="max-w-[62ch]">
      <SectionTitle>{title}</SectionTitle>
      <p className="mt-1.5 text-[16px] leading-relaxed text-text-muted">{children}</p>
    </div>
  )
}

function Listen({ what, onClick }: { what: string; onClick: () => void }) {
  return (
    <IconButton label={`Écouter : ${what}`} onClick={onClick}>
      <Play size={17} fill="currentColor" />
    </IconButton>
  )
}

function Intervals({ root }: { root: number }) {
  const { naming } = useAppSettings()
  return (
    <>
      <Intro title="La distance entre deux notes">
        Tout part de là. Deux cases voisines sur une corde sont séparées d'un demi-ton ; deux demi-tons font un ton. Écoute
        la couleur de chaque distance depuis {noteName(root, naming)}.
      </Intro>
      <ul className="grid gap-x-10 landscape:grid-cols-2">
        {INTERVALS.map((iv) => (
          <li key={iv.semitones} className="flex items-center gap-3 border-b border-border py-2.5">
            <span className="w-14 shrink-0 font-display text-[22px] font-extrabold leading-none">{noteName(pc(root + iv.semitones), naming)}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[16px] font-semibold leading-tight">{iv.name}</span>
              <span className="text-[14px] text-text-faint">
                {iv.symbol}
                {iv.semitones > 0 && `, ${formatStep(iv.semitones)} ${iv.semitones < 4 ? 'ton' : 'tons'}`}
              </span>
            </span>
            <Listen what={iv.name} onClick={() => playFrom(root, [0, iv.semitones], 0.5)} />
          </li>
        ))}
      </ul>
    </>
  )
}

function Chords({ root }: { root: number }) {
  const { naming } = useAppSettings()
  const [id, setId] = useState('maj')
  const quality = CHORD_QUALITIES.find((q) => q.id === id) ?? CHORD_QUALITIES[0]
  const label = chordLabel(root, quality.id, naming)
  const degrees = degreesOf(quality)

  return (
    <>
      <Intro title="Un accord, étage par étage">
        On empile des notes au-dessus de la fondamentale. C'est l'écart entre les étages qui donne sa couleur à l'accord :
        bouge un seul étage d'un demi-ton, et majeur devient mineur.
      </Intro>
      <ChipRow
        label="Type d'accord"
        options={CHORD_QUALITIES.map((q) => ({ id: q.id, label: chordLabel(root, q.id, naming) }))}
        value={quality.id}
        onChange={(next) => {
          setId(next)
          playFrom(root, CHORD_QUALITIES.find((q) => q.id === next)!.intervals, 0.03)
        }}
      />
      <div className="grid items-center gap-6 landscape:grid-cols-2">
        <ChordStackDiagram root={root} intervals={quality.intervals} degrees={degrees} naming={naming} />
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-[40px] font-black leading-none">{label}</p>
              <p className="mt-1 text-[16px] text-text-muted">{quality.label}</p>
            </div>
            <Listen what={label} onClick={() => playFrom(root, quality.intervals, 0.25)} />
          </div>
          <IntervalRuler root={root} intervals={quality.intervals} degrees={degrees} naming={naming} />
          <Link
            to="/accords"
            onClick={() => {
              remember('chord-root', root)
              remember('chord-quality', quality.id)
            }}
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-accent-strong"
          >
            Voir {label} sur le manche <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </>
  )
}

function Scales({ root, naming }: { root: number; naming: 'letters' | 'solfege' }) {
  return (
    <>
      <Intro title="Une gamme, c'est un choix de notes">
        Sur les douze notes disponibles, une gamme en garde cinq à sept. L'ordre des tons et demi-tons fait son caractère.
      </Intro>
      <ul className="grid gap-x-10 landscape:grid-cols-2">
        {SCALE_MODES.map((m) => (
          <li key={m.id} className="border-b border-border py-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[17px] font-semibold leading-tight">{m.label}</p>
                <p className="text-[14px] text-text-faint">Écarts en tons : {spaced(stepsBetween([...m.intervals, 12]))}</p>
              </div>
              <Listen what={m.label} onClick={() => playFrom(root, [...m.intervals, 12], 0.26)} />
            </div>
            <IntervalRuler root={root} intervals={m.intervals} degrees={degreesOf(m)} naming={naming} />
          </li>
        ))}
      </ul>
    </>
  )
}

function Key({ root }: { root: number }) {
  const { naming } = useAppSettings()
  const key = noteName(root, naming)
  return (
    <>
      <Intro title={`Les accords de ${key} majeur`}>
        En empilant des tierces sur chaque note de la gamme, on obtient sept accords qui vont ensemble. On les numérote en
        chiffres romains : majuscule pour majeur, minuscule pour mineur.
      </Intro>
      <ul className="grid grid-cols-4 gap-2 landscape:grid-cols-7">
        {MAJOR_SCALE_DEGREES.map((d) => {
          const chordRoot = pc(root + d.semitones)
          const triad = TRIAD_QUALITIES.find((q) => q.id === d.quality)!
          return (
            <li key={d.roman}>
              <button
                type="button"
                onClick={() => playFrom(chordRoot, triad.intervals, 0.03)}
                className={`flex h-24 w-full flex-col items-center justify-center rounded-md transition-colors ${
                  d.quality === 'maj' ? 'bg-cream text-ink hover:bg-text' : 'bg-surface-3 text-text hover:bg-border-strong'
                }`}
              >
                <span className="text-[14px] font-semibold opacity-75">{d.roman}</span>
                <span className="font-display text-[26px] font-black leading-tight">{chordLabel(chordRoot, d.quality, naming)}</span>
                <span className="text-[13px] opacity-75">{QUALITY_LABEL[d.quality]}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <Intro title="Les suites qu'on entend partout">
        Quelques enchaînements de ces degrés reviennent dans des milliers de chansons. Lance-en un dans le Jam pour le jouer
        en boucle.
      </Intro>
      <ul className="grid gap-x-10 landscape:grid-cols-2">
        {PROGRESSIONS.map((p) => (
          <li key={p.id} className="border-b border-border">
            <Link
              to="/jam"
              onClick={() => {
                remember('jam-root', root)
                remember('jam-progression', p.id)
              }}
              className="flex min-h-[68px] items-center gap-3 py-2"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[17px] font-semibold leading-tight">{p.style}</span>
                <span className="text-[15px] text-text-muted">
                  {spaced(
                    p.degreeIndices.map((di) =>
                      chordLabel(pc(root + MAJOR_SCALE_DEGREES[di].semitones), MAJOR_SCALE_DEGREES[di].quality, naming),
                    ),
                  )}
                </span>
              </span>
              <span className="text-[14px] text-text-faint">{p.roman}</span>
              <ArrowRight size={18} className="shrink-0 text-text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
