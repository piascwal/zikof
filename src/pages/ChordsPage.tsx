import { useMemo, useState } from 'react'
import { Play } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { ChordDiagram } from '../components/fretboard/ChordDiagram'
import { fretMidi, noteName } from '../lib/music/notes'
import { CHORD_QUALITIES, chordLabel, chordToneNames, getVoicings } from '../lib/music/chords'
import { playChordMidis } from '../lib/audio/engine'
import { useAppSettings } from '../context/AppSettings'

export default function ChordsPage() {
  const { instrument, naming } = useAppSettings()
  const [root, setRoot] = useState(0)
  const [quality, setQuality] = useState('maj')

  const voicings = useMemo(() => getVoicings(instrument, root, quality), [instrument, root, quality])
  const tones = useMemo(() => chordToneNames(root, quality, naming), [root, quality, naming])
  const label = chordLabel(root, quality, naming)

  function play(frets: (number | 'x')[]) {
    const midis = frets
      .map((f, i) => (f === 'x' ? null : fretMidi(instrument.tuning, i, f as number)))
      .filter((m): m is number => m !== null)
    playChordMidis(midis)
  }

  return (
    <div className="flex flex-col">
      <PageHeader title="Accords" subtitle={`${label} · ${tones.join(' – ')}`} />

      <div className="border-b border-border px-4 py-3 landscape:px-5">
        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 md:grid-cols-12">
          {Array.from({ length: 12 }, (_, i) => (
            <button
              key={i}
              onClick={() => setRoot(i)}
              className={[
                'rounded-md py-2 text-[13px] font-medium transition-colors',
                root === i
                  ? 'bg-accent text-[#0a0c11]'
                  : 'bg-surface-2 text-text-muted hover:bg-surface-3',
              ].join(' ')}
            >
              {noteName(i, naming)}
            </button>
          ))}
        </div>

        <div className="mt-2.5 -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 landscape:-mx-5 landscape:px-5">
          {CHORD_QUALITIES.map((q) => (
            <button
              key={q.id}
              onClick={() => setQuality(q.id)}
              title={q.label}
              className={[
                'shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                quality === q.id
                  ? 'bg-surface-3 text-accent-strong ring-1 ring-inset ring-accent/40'
                  : 'bg-surface-2 text-text-muted hover:bg-surface-3',
              ].join(' ')}
            >
              {noteName(root, naming)}
              {q.symbol}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 landscape:px-5">
        {voicings.length === 0 ? (
          <p className="py-10 text-center text-sm text-text-muted">
            Aucune position trouvée pour cet accord.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 landscape:grid-cols-4 xl:grid-cols-5">
            {voicings.map((v) => (
              <button
                key={v.id}
                onClick={() => play(v.frets)}
                className="group flex flex-col items-center gap-2 rounded-lg border border-border bg-surface px-3 py-3.5 text-left transition-colors hover:border-border-strong hover:bg-surface-2"
              >
                <ChordDiagram voicing={v} />
                <div className="flex w-full items-center justify-between px-1">
                  <span className="text-[11px] text-text-faint">{v.shapeName}</span>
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
