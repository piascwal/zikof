import { useMemo, useState } from 'react'
import { Play } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { ChordDiagram } from '../components/fretboard/ChordDiagram'
import { fretMidi, noteName, pc } from '../lib/music/notes'
import { TRIAD_QUALITIES, INVERSION_LABELS, getStringSets, findTriadVoicing } from '../lib/music/triads'
import { playChordMidis } from '../lib/audio/engine'
import { useAppSettings } from '../context/AppSettings'

export default function TriadsPage() {
  const { instrument, naming } = useAppSettings()
  const [root, setRoot] = useState(0)
  const [qualityId, setQualityId] = useState('maj')
  const [inversion, setInversion] = useState<0 | 1 | 2>(0)

  const quality = TRIAD_QUALITIES.find((q) => q.id === qualityId)!
  const stringSets = useMemo(() => getStringSets(instrument.numStrings), [instrument.numStrings])

  const cards = useMemo(
    () =>
      stringSets
        .map((set) => ({ set, voicing: findTriadVoicing(instrument, root, quality, set, inversion) }))
        .filter((c): c is { set: [number, number, number]; voicing: NonNullable<typeof c.voicing> } => c.voicing !== null),
    [instrument, root, quality, inversion, stringSets],
  )

  const tones = quality.intervals.map((iv) => noteName(pc(root + iv), naming))
  const label = `${noteName(root, naming)}${quality.symbol}`

  function play(frets: (number | 'x')[]) {
    const midis = frets
      .map((f, i) => (f === 'x' ? null : fretMidi(instrument.tuning, i, f as number)))
      .filter((m): m is number => m !== null)
    playChordMidis(midis, false)
  }

  function stringSetLabel(set: [number, number, number]) {
    return set.map((i) => instrument.stringLabels[i]).join('')
  }

  return (
    <div className="flex flex-col">
      <PageHeader title="Triades" subtitle={`${label} · ${tones.join(' – ')} · ${INVERSION_LABELS[inversion]}`} />

      <div className="border-b border-border px-4 py-3 landscape:px-5">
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

        <div className="mt-2.5 flex gap-1.5">
          {TRIAD_QUALITIES.map((q) => (
            <button
              key={q.id}
              onClick={() => setQualityId(q.id)}
              className={[
                'rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                qualityId === q.id
                  ? 'bg-surface-3 text-accent-strong ring-1 ring-inset ring-accent/40'
                  : 'bg-surface-2 text-text-muted hover:bg-surface-3',
              ].join(' ')}
            >
              {q.label}
            </button>
          ))}
        </div>

        <div className="mt-2 flex gap-1.5">
          {INVERSION_LABELS.map((label, i) => (
            <button
              key={label}
              onClick={() => setInversion(i as 0 | 1 | 2)}
              className={[
                'flex-1 rounded-md px-2 py-1.5 text-[11.5px] font-medium transition-colors',
                inversion === i ? 'bg-accent-soft text-accent-strong' : 'text-text-faint hover:text-text-muted',
              ].join(' ')}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 landscape:px-5">
        {cards.length === 0 ? (
          <p className="py-10 text-center text-sm text-text-muted">
            Aucune position trouvée pour cette triade.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 landscape:grid-cols-4 xl:grid-cols-5">
            {cards.map(({ set, voicing }) => (
              <button
                key={set.join('')}
                onClick={() => play(voicing.frets)}
                className="group flex flex-col items-center gap-2 rounded-lg border border-border bg-surface px-3 py-3.5 text-left transition-colors hover:border-border-strong hover:bg-surface-2"
              >
                <ChordDiagram voicing={voicing} />
                <div className="flex w-full items-center justify-between px-1">
                  <span className="text-[11px] text-text-faint">Cordes {stringSetLabel(set)}</span>
                  <Play size={13} className="text-text-faint group-hover:text-accent-strong" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
