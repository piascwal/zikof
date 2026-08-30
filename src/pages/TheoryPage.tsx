import { useState } from 'react'
import { Play } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { IntervalStrip } from '../components/theory/IntervalStrip'
import { ChordStackDiagram } from '../components/theory/ChordStackDiagram'
import { noteName, intervalLabel, pc } from '../lib/music/notes'
import { CHORD_QUALITIES } from '../lib/music/chordTypes'
import { SCALE_MODES } from '../lib/music/scales'
import { INTERVALS, MAJOR_SCALE_DEGREES, PROGRESSIONS, formatStep } from '../lib/music/theory'
import { TRIAD_QUALITIES } from '../lib/music/triads'
import { getAudioContext, pluckNote } from '../lib/audio/engine'
import { useAppSettings } from '../context/AppSettings'

const QUALITY_LABEL: Record<'maj' | 'min' | 'dim', string> = {
  maj: 'Majeur',
  min: 'Mineur',
  dim: 'Diminué',
}

const ROOT_MIDI_BASE = 60 // C4

function playIntervals(root: number, intervals: number[], arpeggiate: boolean) {
  const ac = getAudioContext()
  const start = ac.currentTime + 0.02
  const gap = arpeggiate ? 0.22 : 0.03
  intervals.forEach((iv, i) => {
    pluckNote(ROOT_MIDI_BASE + root + iv, start + i * gap, 1.3, 0.7)
  })
}

/** Melodic playback: root note, then the target note. */
function playInterval(root: number, semitones: number) {
  const ac = getAudioContext()
  const start = ac.currentTime + 0.02
  pluckNote(ROOT_MIDI_BASE + root, start, 0.9, 0.7)
  pluckNote(ROOT_MIDI_BASE + root + semitones, start + 0.5, 1.1, 0.7)
}

function playProgression(root: number, indices: number[]) {
  const ac = getAudioContext()
  indices.forEach((di, i) => {
    const degree = MAJOR_SCALE_DEGREES[di]
    const chordRoot = pc(root + degree.semitones)
    const triad = TRIAD_QUALITIES.find((q) => q.id === degree.quality)!
    const start = ac.currentTime + 0.02 + i * 0.75
    triad.intervals.forEach((iv, j) => {
      pluckNote(ROOT_MIDI_BASE + chordRoot + iv, start + j * 0.02, 0.8, 0.65)
    })
  })
}

export default function TheoryPage() {
  const { naming } = useAppSettings()
  const [root, setRoot] = useState(0)
  const [diagramQuality, setDiagramQuality] = useState('maj')

  return (
    <div className="flex flex-col">
      <PageHeader title="Théorie" subtitle="Comment se construisent accords et gammes" />

      <div className="border-b border-border px-4 py-3 landscape:px-5">
        <p className="mb-2.5 text-[12.5px] leading-relaxed text-text-muted">
          Un accord ou une gamme se construit en empilant des intervalles au-dessus d'une fondamentale.
          Un intervalle se mesure en tons (t) et demi-tons (½t) : deux notes voisines sur le manche sont
          séparées d'un demi-ton. Choisis une fondamentale pour entendre chaque formule.
        </p>
        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 md:grid-cols-12">
          {Array.from({ length: 12 }, (_, i) => (
            <button
              key={i}
              onClick={() => setRoot(i)}
              className={[
                'rounded-md py-2 text-[13px] font-medium transition-colors',
                root === i ? 'bg-accent text-[#0a0c11]' : 'bg-surface-2 text-text-muted hover:bg-surface-3',
              ].join(' ')}
            >
              {noteName(i, naming)}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 landscape:px-5">
        <h2 className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-text-faint">Intervalles</h2>
        <p className="mb-2.5 text-[12px] text-text-muted">
          La brique de base : la distance entre deux notes. Tous les accords et gammes ci-dessous ne sont
          que des empilements de ces intervalles au-dessus de la fondamentale.
        </p>
        <div className="mb-6 divide-y divide-border rounded-lg border border-border bg-surface">
          {INTERVALS.map((iv) => (
            <div key={iv.semitones} className="flex items-center gap-3 px-3.5 py-2.5">
              <span className="flex h-8 w-11 shrink-0 items-center justify-center rounded-md bg-surface-2 text-[11px] font-semibold text-text">
                {iv.symbol}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium text-text">{iv.name}</p>
                <p className="text-[10.5px] text-text-faint">
                  {iv.semitones === 0 ? '—' : `${formatStep(iv.semitones)}t`} · {noteName(root, naming)} → {noteName(pc(root + iv.semitones), naming)}
                </p>
              </div>
              <button
                onClick={() => playInterval(root, iv.semitones)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-text-muted hover:bg-accent-soft hover:text-accent-strong"
              >
                <Play size={13} fill="currentColor" />
              </button>
            </div>
          ))}
        </div>

        <h2 className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-text-faint">
          Comment se construit un accord
        </h2>
        <p className="mb-2.5 text-[12px] text-text-muted">
          On empile des notes au-dessus de la fondamentale, une à une, chacune séparée de la précédente
          par un intervalle précis. Choisis un type d'accord pour voir sa construction, étage par étage.
        </p>
        <div className="mb-2.5 -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 landscape:-mx-5 landscape:px-5">
          {CHORD_QUALITIES.map((q) => (
            <button
              key={q.id}
              onClick={() => setDiagramQuality(q.id)}
              className={[
                'shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                diagramQuality === q.id
                  ? 'bg-surface-3 text-accent-strong ring-1 ring-inset ring-accent/40'
                  : 'bg-surface-2 text-text-muted hover:bg-surface-3',
              ].join(' ')}
            >
              {noteName(root, naming)}
              {q.symbol}
            </button>
          ))}
        </div>
        <div className="mb-6 rounded-lg border border-border bg-surface py-2">
          <ChordStackDiagram
            root={root}
            intervals={CHORD_QUALITIES.find((q) => q.id === diagramQuality)!.intervals}
            naming={naming}
          />
        </div>

        <h2 className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-text-faint">Accords</h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 landscape:grid-cols-3">
          {CHORD_QUALITIES.map((q) => (
            <div key={q.id} className="rounded-lg border border-border bg-surface px-4 py-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[13.5px] font-semibold text-text">
                    {noteName(root, naming)}
                    {q.symbol}
                  </p>
                  <p className="text-[11px] text-text-faint">
                    {q.label} · {q.intervals.map((iv) => intervalLabel(iv)).join(' – ')}
                  </p>
                </div>
                <button
                  onClick={() => playIntervals(root, q.intervals, false)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-text-muted hover:bg-accent-soft hover:text-accent-strong"
                >
                  <Play size={13} fill="currentColor" />
                </button>
              </div>
              <IntervalStrip root={root} intervals={q.intervals} naming={naming} />
            </div>
          ))}
        </div>

        <h2 className="mb-2 mt-6 text-[12px] font-semibold uppercase tracking-wider text-text-faint">Gammes</h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 landscape:grid-cols-3">
          {SCALE_MODES.map((m) => (
            <div key={m.id} className="rounded-lg border border-border bg-surface px-4 py-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[13.5px] font-semibold text-text">
                    {noteName(root, naming)} {m.label}
                  </p>
                  <p className="text-[11px] text-text-faint">
                    {m.intervals.map((iv) => intervalLabel(iv)).join(' – ')}
                  </p>
                </div>
                <button
                  onClick={() => playIntervals(root, m.intervals, true)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-text-muted hover:bg-accent-soft hover:text-accent-strong"
                >
                  <Play size={13} fill="currentColor" />
                </button>
              </div>
              <IntervalStrip root={root} intervals={m.intervals} naming={naming} />
            </div>
          ))}
        </div>

        <h2 className="mb-2 mt-6 text-[12px] font-semibold uppercase tracking-wider text-text-faint">
          Degrés de la gamme majeure
        </h2>
        <p className="mb-2.5 text-[12px] text-text-muted">
          En empilant des tierces sur chaque note de la gamme majeure, on obtient un accord par degré —
          la base de toutes les progressions (ex. I – IV – V).
        </p>
        <div className="mb-6 divide-y divide-border rounded-lg border border-border bg-surface">
          {MAJOR_SCALE_DEGREES.map((d) => {
            const degreeRoot = pc(root + d.semitones)
            const triad = TRIAD_QUALITIES.find((q) => q.id === d.quality)!
            return (
              <div key={d.roman} className="flex items-center gap-3 px-3.5 py-2.5">
                <span className="flex h-8 w-11 shrink-0 items-center justify-center rounded-md bg-surface-2 text-[12px] font-semibold text-text">
                  {d.roman}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-medium text-text">
                    {d.frenchName} · {noteName(degreeRoot, naming)}
                    {triad.symbol}
                  </p>
                  <p className="text-[10.5px] text-text-faint">{QUALITY_LABEL[d.quality]}</p>
                </div>
                <button
                  onClick={() => playIntervals(degreeRoot, triad.intervals, false)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-text-muted hover:bg-accent-soft hover:text-accent-strong"
                >
                  <Play size={13} fill="currentColor" />
                </button>
              </div>
            )
          })}
        </div>

        <h2 className="mb-2 mt-6 text-[12px] font-semibold uppercase tracking-wider text-text-faint">
          Progressions courantes par style
        </h2>
        <p className="mb-2.5 text-[12px] text-text-muted">
          Certains enchaînements de degrés reviennent sans cesse selon le style — les mêmes couleurs
          harmoniques, transposées dans n'importe quelle tonalité.
        </p>
        <div className="mb-6 divide-y divide-border rounded-lg border border-border bg-surface">
          {PROGRESSIONS.map((p) => {
            const chordNames = p.degreeIndices.map((di) => {
              const d = MAJOR_SCALE_DEGREES[di]
              const triad = TRIAD_QUALITIES.find((q) => q.id === d.quality)!
              return `${noteName(pc(root + d.semitones), naming)}${triad.symbol}`
            })
            return (
              <div key={p.id} className="flex items-center gap-3 px-3.5 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-medium text-text">{p.style}</p>
                  <p className="text-[10.5px] text-text-faint">
                    {p.roman} · {chordNames.join(' – ')}
                  </p>
                </div>
                <button
                  onClick={() => playProgression(root, p.degreeIndices)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-text-muted hover:bg-accent-soft hover:text-accent-strong"
                >
                  <Play size={13} fill="currentColor" />
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
