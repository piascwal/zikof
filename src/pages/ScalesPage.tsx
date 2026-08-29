import { useMemo, useState } from 'react'
import { PageHeader } from '../components/layout/PageHeader'
import { Fretboard, type FretboardNote } from '../components/fretboard/Fretboard'
import { fretMidi, noteName, pc } from '../lib/music/notes'
import { SCALE_MODES, degreeLabel, getMode, getScaleNotes, getScalePositions } from '../lib/music/scales'
import { pluckNote, getAudioContext } from '../lib/audio/engine'
import { useAppSettings } from '../context/AppSettings'

export default function ScalesPage() {
  const { instrument, naming } = useAppSettings()
  const [root, setRoot] = useState(0)
  const [modeId, setModeId] = useState('ionian')
  const [chromatic, setChromatic] = useState(false)
  const positions = useMemo(() => getScalePositions(root), [root])
  const [positionIdx, setPositionIdx] = useState<number | null>(0)

  const mode = getMode(modeId)
  const fretWindow = positionIdx === null ? { startFret: 0, endFret: 15 } : positions[positionIdx]

  const notes: FretboardNote[] = useMemo(() => {
    if (chromatic) {
      const out: FretboardNote[] = []
      for (let s = 0; s < instrument.numStrings; s++) {
        for (let f = fretWindow.startFret; f <= fretWindow.endFret; f++) {
          const p = pc(instrument.tuning[s] + f)
          out.push({ stringIndex: s, fret: f, label: noteName(p, naming), isRoot: p === root })
        }
      }
      return out
    }
    const raw = getScaleNotes(instrument, root, modeId, 15).filter(
      (n) => n.fret >= fretWindow.startFret && n.fret <= fretWindow.endFret,
    )
    return raw.map((n) => ({
      stringIndex: n.stringIndex,
      fret: n.fret,
      label: degreeLabel(root, n.pitchClass),
      isRoot: n.isRoot,
    }))
  }, [chromatic, instrument, root, modeId, naming, fretWindow.startFret, fretWindow.endFret])

  function handleNoteClick(n: FretboardNote) {
    getAudioContext()
    pluckNote(fretMidi(instrument.tuning, n.stringIndex, n.fret), getAudioContext().currentTime + 0.01, 1.1, 0.75)
  }

  const scaleTones = mode.intervals.map((iv) => noteName(pc(root + iv), naming))

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Gammes"
        subtitle={
          chromatic
            ? `${noteName(root, naming)} · toutes les notes`
            : `${noteName(root, naming)} ${mode.label} · ${scaleTones.join(' – ')}`
        }
        actions={
          <div className="flex gap-0.5 rounded-md bg-surface-2 p-0.5">
            <button
              onClick={() => setChromatic(false)}
              className={[
                'rounded px-2.5 py-1 text-[11.5px] font-medium transition-colors',
                !chromatic ? 'bg-surface-3 text-accent-strong' : 'text-text-faint',
              ].join(' ')}
            >
              Gamme
            </button>
            <button
              onClick={() => setChromatic(true)}
              className={[
                'rounded px-2.5 py-1 text-[11.5px] font-medium transition-colors',
                chromatic ? 'bg-surface-3 text-accent-strong' : 'text-text-faint',
              ].join(' ')}
            >
              Toutes les notes
            </button>
          </div>
        }
      />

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

        {!chromatic && (
          <div className="mt-2.5 -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 landscape:-mx-5 landscape:px-5">
            {SCALE_MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => setModeId(m.id)}
                className={[
                  'shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                  modeId === m.id
                    ? 'bg-surface-3 text-accent-strong ring-1 ring-inset ring-accent/40'
                    : 'bg-surface-2 text-text-muted hover:bg-surface-3',
                ].join(' ')}
              >
                {m.shortLabel}
              </button>
            ))}
          </div>
        )}

        <div className="mt-2 -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 landscape:-mx-5 landscape:px-5">
          {positions.map((p, i) => (
            <button
              key={p.label}
              onClick={() => setPositionIdx(i)}
              className={[
                'shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors',
                positionIdx === i
                  ? 'bg-accent-soft text-accent-strong'
                  : 'text-text-faint hover:text-text-muted',
              ].join(' ')}
            >
              {i + 1}
            </button>
          ))}
          <button
            onClick={() => setPositionIdx(null)}
            className={[
              'shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors',
              positionIdx === null
                ? 'bg-accent-soft text-accent-strong'
                : 'text-text-faint hover:text-text-muted',
            ].join(' ')}
          >
            Manche complet
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 landscape:px-5">
        <Fretboard
          startFret={fretWindow.startFret}
          endFret={fretWindow.endFret}
          notes={notes}
          stringLabels={instrument.stringLabels}
          onNoteClick={handleNoteClick}
        />
      </div>
    </div>
  )
}
