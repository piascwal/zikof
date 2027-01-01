import { useState, type ReactNode } from 'react'
import { ChevronsDown, ListMusic } from 'lucide-react'
import { useAppSettings } from '../../context/AppSettings'
import { playChordMidis } from '../../lib/audio/engine'
import { degreePerString, voicingMidis } from '../../lib/labels'
import { usePersistentState } from '../../hooks/usePersistentState'
import { Button, Segmented } from '../ui/Controls'
import { ChordDiagram } from './ChordDiagram'
import type { DiagramData } from './diagram'
import { StrumBoard } from './StrumBoard'

export interface StageVoicing extends DiagramData {
  id: string
  name: string
}

/**
 * Cœur des écrans Accords et Triades : le manche à gratter et les positions
 * possibles. À monter avec une `key` par accord pour repartir de la
 * première position. `children` reçoit les sélecteurs.
 */
export function ChordStage({
  root,
  formula,
  voicings,
  children,
}: {
  root: number
  formula: { intervals: number[]; degrees?: string[] }
  voicings: StageVoicing[]
  children: ReactNode
}) {
  const { instrument } = useAppSettings()
  const [index, setIndex] = useState(0)
  const [strumKey, setStrumKey] = useState(0)
  const [dots, setDots] = usePersistentState<'degrees' | 'fingers'>('dots', 'degrees')
  const voicing = voicings[Math.min(index, voicings.length - 1)]

  const hasFingers = voicing?.fingers?.some((f) => f !== null) ?? false
  const labels =
    voicing &&
    (hasFingers && dots === 'fingers'
      ? voicing.fingers!.map((f) => (f ? String(f) : null))
      : degreePerString(instrument.tuning, voicing.frets, root, formula))

  function play(v: StageVoicing, gap: number) {
    playChordMidis(
      voicingMidis(instrument.tuning, v.frets).filter((m) => m !== null),
      gap,
    )
    setStrumKey((k) => k + 1)
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-x-10 px-4 pb-6 landscape:grid-cols-2">
      <section className="min-w-0">
        {voicing ? (
          <>
            <StrumBoard
              voicing={voicing}
              labels={labels}
              strumKey={strumKey}
              className="mx-auto h-[min(270px,42svh)] w-full landscape:h-[min(340px,62svh)]"
            />
            <div className="mt-3 flex gap-2">
              <Button variant="primary" className="flex-1" onClick={() => play(voicing, 0.03)}>
                <ChevronsDown size={20} /> Gratter
              </Button>
              <Button className="flex-1" onClick={() => play(voicing, 0.24)}>
                <ListMusic size={19} /> Arpège
              </Button>
            </div>
          </>
        ) : (
          <p className="py-16 text-center text-text-muted">
            Aucune position jouable trouvée. Essaie une autre fondamentale ou un autre type.
          </p>
        )}
      </section>

      <section className="mt-4 flex min-w-0 flex-col gap-4 landscape:mt-0">
        {children}
        {voicings.length > 0 && (
          <div role="group" aria-label="Positions" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
            {voicings.map((v, i) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={i === index}
                aria-label={`${v.name}, case ${v.baseFret}`}
                onClick={() => {
                  setIndex(i)
                  play(v, 0.03)
                }}
                className={`flex w-[88px] shrink-0 flex-col items-center gap-1 rounded-md border-2 px-1 pb-1.5 pt-2 transition-colors ${
                  i === index ? 'border-accent bg-surface-2 text-text' : 'border-transparent bg-surface text-text-muted hover:bg-surface-2'
                }`}
              >
                <ChordDiagram voicing={v} className="h-[76px]" />
                <span className="w-full truncate text-center text-[13px] font-medium">{v.name}</span>
              </button>
            ))}
          </div>
        )}
        {hasFingers && (
          <Segmented
            label="Contenu des pastilles"
            options={[
              { id: 'degrees', label: 'Degrés' },
              { id: 'fingers', label: 'Doigts' },
            ]}
            value={dots}
            onChange={setDots}
          />
        )}
      </section>
    </div>
  )
}
