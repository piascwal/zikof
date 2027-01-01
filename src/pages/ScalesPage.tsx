import { useMemo } from 'react'
import { Play, Square } from 'lucide-react'
import { Fretboard, type FretboardNote } from '../components/fretboard/Fretboard'
import { PageHeader } from '../components/layout/PageHeader'
import { Button, ChipRow, Segmented, TempoStepper } from '../components/ui/Controls'
import { RootPicker } from '../components/ui/RootPicker'
import { useAppSettings } from '../context/AppSettings'
import { isRoot, isTempo, usePersistentState } from '../hooks/usePersistentState'
import { useSequencer } from '../hooks/useSequencer'
import { getAudioContext, pluckNote } from '../lib/audio/engine'
import { spaced, stringNames } from '../lib/labels'
import { fretMidi, noteName, pc } from '../lib/music/notes'
import { SCALE_MODES, degreeLabel, getMode, getPositionNotes, getScaleNotes, getScalePositions, scaleToneNames } from '../lib/music/scales'

const LAST_FRET = 15
const WHOLE_NECK = { label: 'Tout le manche', startFret: 0, endFret: LAST_FRET }
const CHROMATIC = Array.from({ length: 12 }, (_, i) => i)
const MODE_OPTIONS = SCALE_MODES.map((m) => ({ id: m.id, label: m.shortLabel }))
const VIEWS = [
  { id: 'degrees', label: 'Degrés' },
  { id: 'names', label: 'Notes' },
  { id: 'chromatic', label: 'Toutes les notes' },
] as const

export default function ScalesPage() {
  const { instrument, naming } = useAppSettings()
  const [root, setRoot] = usePersistentState<number>('scale-root', 9, isRoot)
  const [modeId, setModeId] = usePersistentState('scale-mode', 'minpenta', (id) => SCALE_MODES.some((m) => m.id === id))
  const [view, setView] = usePersistentState<(typeof VIEWS)[number]['id']>('scale-view', 'degrees')
  const [position, setPosition] = usePersistentState<number>('scale-position', 0)
  const [bpm, setBpm] = usePersistentState<number>('scale-bpm', 80, isTempo)

  const mode = getMode(modeId)
  const positions = useMemo(() => getScalePositions(root, instrument, modeId), [root, instrument, modeId])
  const current = Math.min(position, positions.length - 1)
  const window = current < 0 ? WHOLE_NECK : positions[current]
  const { startFret, endFret } = window
  const chromatic = view === 'chromatic'
  const toneNames = useMemo(() => scaleToneNames(root, modeId, naming), [root, modeId, naming])
  const rootNames = CHROMATIC.map((r) => (chromatic ? noteName(r, naming) : scaleToneNames(r, modeId, naming)[0]))

  const notes: FretboardNote[] = useMemo(() => {
    if (chromatic) {
      return instrument.tuning.flatMap((open, s) =>
        Array.from({ length: endFret - startFret + 1 }, (_, i) => {
          const p = pc(open + startFret + i)
          return { stringIndex: s, fret: startFret + i, label: noteName(p, naming), isRoot: p === root }
        }),
      )
    }
    return (current < 0 ? getScaleNotes(instrument, root, modeId, LAST_FRET) : getPositionNotes(instrument, root, modeId, window)).map((n) => ({
        stringIndex: n.stringIndex,
        fret: n.fret,
        label: view === 'names' ? toneNames[n.degreeIndex] : degreeLabel(root, n.pitchClass, modeId),
        isRoot: n.isRoot,
      }))
  }, [chromatic, view, instrument, root, modeId, naming, current, window, startFret, endFret, toneNames])

  /** Aller-retour du grave à l'aigu, chaque hauteur une seule fois. */
  const run = useMemo(() => {
    const byPitch = new Map<number, FretboardNote>()
    for (const n of notes) {
      const m = fretMidi(instrument.tuning, n.stringIndex, n.fret)
      if (!byPitch.has(m)) byPitch.set(m, n)
    }
    const up = [...byPitch].sort(([a], [b]) => a - b).map(([midi, note]) => ({ midi, note }))
    return [...up, ...up.slice(1, -1).reverse()]
  }, [notes, instrument])

  const { playing, step, stop, toggle } = useSequencer({
    bpm,
    totalSteps: run.length,
    subdivision: 2,
    onStep: (s, time) => {
      const n = run[s]
      if (n) pluckNote(n.midi, time, 0.6, 0.75)
    },
  })
  const active = playing ? run[step]?.note : undefined

  /** Changer de gamme arrête la lecture, qui ne correspondrait plus au manche. */
  function change<T>(set: (v: T) => void) {
    return (v: T) => {
      if (playing) stop()
      set(v)
    }
  }

  return (
    <>
      <PageHeader
        title={`${rootNames[root]} ${chromatic ? 'chromatique' : mode.shortLabel.toLowerCase()}`}
        subtitle={spaced(chromatic ? CHROMATIC.map((iv) => noteName(pc(root + iv), naming)) : toneNames)}
      />
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 pb-6">
        <div className="-mx-4 bg-surface py-3 sm:mx-0 sm:rounded-md">
          <Fretboard
            startFret={startFret}
            endFret={endFret}
            notes={notes}
            stringLabels={stringNames(instrument, naming)}
            activeNoteKey={active && `${active.stringIndex}-${active.fret}`}
            onNoteClick={(n) => pluckNote(fretMidi(instrument.tuning, n.stringIndex, n.fret), getAudioContext().currentTime, 2, 0.75)}
          />
        </div>

        <div className="flex gap-2">
          <Button variant="primary" className="flex-1" onClick={toggle}>
            {playing ? <Square size={17} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
            {playing ? 'Arrêter' : 'Écouter'}
          </Button>
          <TempoStepper bpm={bpm} onChange={(v) => isTempo(v) && setBpm(v)} />
        </div>

        <div className="grid gap-x-10 gap-y-4 landscape:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-4">
            {!chromatic && <ChipRow label="Gamme" options={MODE_OPTIONS} value={modeId} onChange={change(setModeId)} />}
            <RootPicker root={root} names={rootNames} onChange={change(setRoot)} />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <Segmented
              label="Position sur le manche"
              options={[...positions.map((_, i) => ({ id: i, label: String(i + 1) })), { id: -1, label: 'Tout' }]}
              value={current}
              onChange={change(setPosition)}
            />
            <Segmented label="Affichage" options={VIEWS} value={view} onChange={change(setView)} />
          </div>
        </div>
      </div>
    </>
  )
}
