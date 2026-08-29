import { useMemo, useState } from 'react'
import { PageHeader } from '../components/layout/PageHeader'
import { Fretboard, type FretboardNote } from '../components/fretboard/Fretboard'
import { NOTE_NAMES, fretMidi, noteName } from '../lib/music/notes'
import { SCALE_MODES, degreeLabel, getMode, getScaleNotes, getScalePositions } from '../lib/music/scales'
import { pluckNote, getAudioContext } from '../lib/audio/engine'

export default function ScalesPage() {
  const [root, setRoot] = useState(0)
  const [modeId, setModeId] = useState('ionian')
  const positions = useMemo(() => getScalePositions(root), [root])
  const [positionIdx, setPositionIdx] = useState<number | null>(0)

  const mode = getMode(modeId)
  const fretWindow = positionIdx === null ? { startFret: 0, endFret: 15 } : positions[positionIdx]

  const notes: FretboardNote[] = useMemo(() => {
    const raw = getScaleNotes(root, modeId, 15).filter(
      (n) => n.fret >= fretWindow.startFret && n.fret <= fretWindow.endFret,
    )
    return raw.map((n) => ({
      stringIndex: n.stringIndex,
      fret: n.fret,
      label: degreeLabel(root, n.pitchClass),
      isRoot: n.isRoot,
    }))
  }, [root, modeId, fretWindow.startFret, fretWindow.endFret])

  function handleNoteClick(n: FretboardNote) {
    getAudioContext()
    pluckNote(fretMidi(n.stringIndex, n.fret), getAudioContext().currentTime + 0.01, 1.1, 0.75)
  }

  const scaleTones = mode.intervals.map((iv) => noteName((root + iv) % 12))

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Gammes"
        subtitle={`${noteName(root)} ${mode.label} · ${scaleTones.join(' – ')}`}
      />

      <div className="border-b border-border px-4 py-3 landscape:px-5">
        <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
          {NOTE_NAMES.map((name, i) => (
            <button
              key={name}
              onClick={() => setRoot(i)}
              className={[
                'rounded-md py-2 text-[13px] font-medium transition-colors',
                root === i
                  ? 'bg-accent text-[#0a0c11]'
                  : 'bg-surface-2 text-text-muted hover:bg-surface-3',
              ].join(' ')}
            >
              {name}
            </button>
          ))}
        </div>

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
        <Fretboard startFret={fretWindow.startFret} endFret={fretWindow.endFret} notes={notes} onNoteClick={handleNoteClick} />
      </div>
    </div>
  )
}
