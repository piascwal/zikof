import { useEffect, useState } from 'react'
import { Play, Pause, Plus, Minus, Timer, Trash2 } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { TabGrid, type Selection } from '../components/tab/TabGrid'
import { FretKeypad } from '../components/tab/FretKeypad'
import { useTabPlayback } from '../hooks/useTabPlayback'
import { useAppSettings } from '../context/AppSettings'
import { emptyMeasure, emptyProject, COLS_PER_MEASURE, type TabProject } from '../lib/tab/types'

function storageKey(instrumentId: string) {
  return `zikof-tab-project-${instrumentId}`
}

function loadProject(instrumentId: string, numStrings: number): TabProject {
  try {
    const raw = localStorage.getItem(storageKey(instrumentId))
    if (raw) return JSON.parse(raw) as TabProject
  } catch {
    /* ignore corrupted storage */
  }
  return emptyProject(numStrings)
}

export default function TabEditorPage() {
  const { instrument } = useAppSettings()
  const [project, setProject] = useState<TabProject>(() => loadProject(instrument.id, instrument.numStrings))
  const [selected, setSelected] = useState<Selection | null>(null)
  const [draft, setDraft] = useState('')
  const [metronomeOn, setMetronomeOn] = useState(true)

  useEffect(() => {
    setProject(loadProject(instrument.id, instrument.numStrings))
    setSelected(null)
    setDraft('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instrument.id])

  const { playing, playhead, toggle } = useTabPlayback(instrument, project.bpm, project.measures, metronomeOn)

  useEffect(() => {
    localStorage.setItem(storageKey(instrument.id), JSON.stringify(project))
  }, [instrument.id, project])

  function setBpm(bpm: number) {
    setProject((p) => ({ ...p, bpm: Math.min(240, Math.max(30, bpm)) }))
  }

  function updateCell(sel: Selection, value: number | 'x' | null) {
    setProject((p) => {
      const measures = p.measures.map((m, i) => {
        if (i !== sel.measure) return m
        const cells = m.cells.map((row, s) =>
          s === sel.string ? row.map((c, ci) => (ci === sel.col ? value : c)) : row,
        )
        return { cells }
      })
      return { ...p, measures }
    })
  }

  function selectCell(sel: Selection) {
    setSelected(sel)
    const value = project.measures[sel.measure]?.cells[sel.string]?.[sel.col]
    setDraft(typeof value === 'number' ? String(value) : '')
  }

  function handleDigit(d: string) {
    if (!selected) return
    let next = draft + d
    if (draft.length >= 2 || Number(next) > 24) next = d
    setDraft(next)
    updateCell(selected, Number(next))
  }

  function handleClear() {
    if (!selected) return
    updateCell(selected, null)
    setDraft('')
  }

  function handleMute() {
    if (!selected) return
    updateCell(selected, 'x')
    setDraft('')
  }

  function handleMove(dir: 'left' | 'right' | 'up' | 'down') {
    if (!selected) return
    let { measure, string, col } = selected
    if (dir === 'up') string = Math.min(instrument.numStrings - 1, string + 1)
    if (dir === 'down') string = Math.max(0, string - 1)
    if (dir === 'left') {
      col -= 1
      if (col < 0) {
        if (measure > 0) {
          measure -= 1
          col = COLS_PER_MEASURE - 1
        } else col = 0
      }
    }
    if (dir === 'right') {
      col += 1
      if (col >= COLS_PER_MEASURE) {
        if (measure < project.measures.length - 1) {
          measure += 1
          col = 0
        } else col = COLS_PER_MEASURE - 1
      }
    }
    selectCell({ measure, string, col })
  }

  function addMeasure() {
    setProject((p) => ({ ...p, measures: [...p.measures, emptyMeasure(instrument.numStrings)] }))
  }

  function removeMeasure() {
    setProject((p) => {
      if (p.measures.length <= 1) return p
      return { ...p, measures: p.measures.slice(0, -1) }
    })
    setSelected((s) => (s && s.measure >= project.measures.length - 1 ? null : s))
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Tablature"
        subtitle={`${instrument.label} · ${project.measures.length} mesures`}
        actions={
          <button
            onClick={toggle}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-[#0a0c11] active:scale-95"
          >
            {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2.5 landscape:px-5">
        <div className="flex items-center gap-1.5 rounded-md bg-surface-2 px-1.5 py-1">
          <button onClick={() => setBpm(project.bpm - 5)} className="flex h-6 w-6 items-center justify-center rounded text-text-muted hover:bg-surface-3">
            <Minus size={13} />
          </button>
          <span className="w-10 text-center text-[12.5px] font-semibold tabular-nums text-text">{project.bpm}</span>
          <button onClick={() => setBpm(project.bpm + 5)} className="flex h-6 w-6 items-center justify-center rounded text-text-muted hover:bg-surface-3">
            <Plus size={13} />
          </button>
        </div>

        <button
          onClick={() => setMetronomeOn((v) => !v)}
          className={[
            'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors',
            metronomeOn ? 'bg-accent-soft text-accent-strong' : 'bg-surface-2 text-text-faint',
          ].join(' ')}
        >
          <Timer size={13} /> Métronome
        </button>

        <div className="ml-auto flex items-center gap-1.5">
          <button onClick={addMeasure} className="flex items-center gap-1 rounded-md bg-surface-2 px-2.5 py-1.5 text-[12px] font-medium text-text-muted hover:bg-surface-3">
            <Plus size={13} /> Mesure
          </button>
          <button onClick={removeMeasure} className="flex h-[30px] w-[30px] items-center justify-center rounded-md bg-surface-2 text-text-muted hover:bg-surface-3">
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      <div className="flex-1 px-4 py-6 landscape:px-5">
        <TabGrid
          measures={project.measures}
          stringLabels={instrument.stringLabels}
          selected={selected}
          onSelect={selectCell}
          playhead={playhead}
        />
      </div>

      <FretKeypad
        disabled={!selected}
        onDigit={handleDigit}
        onClear={handleClear}
        onMute={handleMute}
        onMove={handleMove}
      />
    </div>
  )
}
