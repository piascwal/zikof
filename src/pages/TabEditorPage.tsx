import { useEffect, useState } from 'react'
import { Plus, Timer, Trash2, Undo2 } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { FretKeypad, type Direction } from '../components/tab/FretKeypad'
import { TabGrid, type Selection } from '../components/tab/TabGrid'
import { Button, IconButton, PlayButton, TempoStepper } from '../components/ui/Controls'
import { useAppSettings } from '../context/AppSettings'
import { useSequencer } from '../hooks/useSequencer'
import { getAudioContext, playClick, pluckNote } from '../lib/audio/engine'
import type { Instrument } from '../lib/instruments'
import { stringNames } from '../lib/labels'
import { fretMidi } from '../lib/music/notes'
import { COLS_PER_MEASURE, emptyMeasure, emptyProject, type CellValue, type TabProject } from '../lib/tab/types'

const MAX_UNDO = 60
const storageKey = (instrument: Instrument) => `zikof-tab-project-${instrument.id}`

function loadProject(instrument: Instrument): TabProject {
  try {
    const project = JSON.parse(localStorage.getItem(storageKey(instrument)) ?? 'null') as TabProject | null
    if (project?.measures?.length && project.measures.every((m) => m.cells.length === instrument.numStrings)) return project
  } catch {
    /* sauvegarde illisible : on repart d'une tablature vide */
  }
  return emptyProject(instrument.numStrings)
}

/** Une tablature par instrument : changer d'instrument remonte un éditeur neuf. */
export default function TabEditorPage() {
  const { instrument } = useAppSettings()
  return <TabEditor key={instrument.id} instrument={instrument} />
}

function TabEditor({ instrument }: { instrument: Instrument }) {
  const { naming } = useAppSettings()
  const [project, setProject] = useState(() => loadProject(instrument))
  const [history, setHistory] = useState<TabProject['measures'][]>([])
  const [selected, setSelected] = useState<Selection | null>(null)
  /** Chiffres déjà tapés dans la case, pour saisir 10 à 24 en deux temps. */
  const [draft, setDraft] = useState('')
  const [metronomeOn, setMetronomeOn] = useState(true)
  const { measures, bpm } = project

  useEffect(() => {
    localStorage.setItem(storageKey(instrument), JSON.stringify(project))
  }, [instrument, project])

  const { playing, step, toggle } = useSequencer({
    bpm,
    totalSteps: measures.length * COLS_PER_MEASURE,
    subdivision: 4,
    onStep: (s, time) => {
      const col = s % COLS_PER_MEASURE
      if (metronomeOn && col % 4 === 0) playClick(time, col === 0 ? 'accent' : 'beat')
      measures[Math.floor(s / COLS_PER_MEASURE)]?.cells.forEach((row, string) => {
        const v = row[col]
        if (typeof v === 'number') pluckNote(fretMidi(instrument.tuning, string, v), time, 1, 0.75)
      })
    },
  })
  const playhead = step < 0 ? null : { measure: Math.floor(step / COLS_PER_MEASURE), col: step % COLS_PER_MEASURE }

  function commit(next: TabProject['measures']) {
    setHistory((h) => [...h.slice(1 - MAX_UNDO), measures])
    setProject((p) => ({ ...p, measures: next }))
  }

  function undo() {
    const previous = history.at(-1)
    if (!previous) return
    setHistory((h) => h.slice(0, -1))
    setProject((p) => ({ ...p, measures: previous }))
    setSelected((s) => (s && s.measure < previous.length ? s : null))
    setDraft('')
  }

  function write(value: CellValue) {
    if (!selected) return
    commit(
      measures.map((m, i) =>
        i !== selected.measure
          ? m
          : { cells: m.cells.map((row, s) => (s === selected.string ? row.map((c, col) => (col === selected.col ? value : c)) : row)) },
      ),
    )
    if (typeof value === 'number' && !playing) {
      pluckNote(fretMidi(instrument.tuning, selected.string, value), getAudioContext().currentTime, 1, 0.75)
    }
  }

  function select(next: Selection) {
    setSelected(next)
    setDraft('')
  }

  function digit(d: string) {
    const joined = draft + d
    const next = draft !== '' && Number(joined) <= 24 ? joined : d
    setDraft(next.length >= 2 ? '' : next)
    write(Number(next))
  }

  /** Écrit une valeur qui ne se complète pas par un second chiffre. */
  function writeWhole(value: 'x' | null) {
    write(value)
    setDraft('')
  }

  function move(dir: Direction) {
    if (!selected) return
    const { measure, string, col } = selected
    if (dir === 'up') select({ measure, col, string: Math.min(instrument.numStrings - 1, string + 1) })
    else if (dir === 'down') select({ measure, col, string: Math.max(0, string - 1) })
    else {
      const last = measures.length * COLS_PER_MEASURE - 1
      const at = Math.min(last, Math.max(0, measure * COLS_PER_MEASURE + col + (dir === 'left' ? -1 : 1)))
      select({ string, measure: Math.floor(at / COLS_PER_MEASURE), col: at % COLS_PER_MEASURE })
    }
  }

  function removeMeasure() {
    if (measures.length <= 1) return
    commit(measures.slice(0, -1))
    setSelected((s) => (s && s.measure >= measures.length - 1 ? null : s))
  }

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader title="Tablature" back />
      <div className="mx-auto flex w-full max-w-5xl items-center gap-2 px-4 pb-4">
        <PlayButton playing={playing} onClick={toggle} size={48} label="Écouter la tablature" />
        <TempoStepper
          bpm={bpm}
          onChange={(v) => setProject((p) => ({ ...p, bpm: Math.min(240, Math.max(30, v)) }))}
        />
        <IconButton
          label={metronomeOn ? 'Couper le clic du métronome' : 'Activer le clic du métronome'}
          aria-pressed={metronomeOn}
          className={metronomeOn ? 'text-lamp!' : ''}
          onClick={() => setMetronomeOn((v) => !v)}
        >
          <Timer size={20} />
        </IconButton>
        <IconButton label="Annuler la dernière modification" className="ml-auto" disabled={history.length === 0} onClick={undo}>
          <Undo2 size={20} />
        </IconButton>
      </div>

      <div className="mx-auto w-full max-w-5xl flex-1 px-4 pb-6">
        <TabGrid measures={measures} stringLabels={stringNames(instrument, naming)} selected={selected} onSelect={select} playhead={playhead} />
        <div className="mt-5 flex gap-2">
          <Button className="flex-1" onClick={() => commit([...measures, emptyMeasure(instrument.numStrings)])}>
            <Plus size={19} /> Ajouter une mesure
          </Button>
          <IconButton label="Retirer la dernière mesure" className="h-12 w-12" disabled={measures.length <= 1} onClick={removeMeasure}>
            <Trash2 size={19} />
          </IconButton>
        </div>
      </div>

      <div className="sticky bottom-0 border-t border-border bg-surface px-3 py-2.5">
        {selected ? (
          <FretKeypad onDigit={digit} onClear={() => writeWhole(null)} onMute={() => writeWhole('x')} onMove={move} />
        ) : (
          <p className="py-2 text-center text-[15px] text-text-muted">Touche une corde sur la grille pour y écrire une case.</p>
        )}
      </div>
    </div>
  )
}
