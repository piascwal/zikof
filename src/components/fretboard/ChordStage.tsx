import { useState, type ReactNode } from 'react'
import { ChevronsDown, ListMusic, Repeat2 } from 'lucide-react'
import { useAppSettings } from '../../context/AppSettings'
import { playChordMidis } from '../../lib/audio/engine'
import { degreePerString, voicingMidis } from '../../lib/labels'
import { usePersistentState } from '../../hooks/usePersistentState'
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
  formula: { intervals: number[]; degrees: string[] }
  voicings: StageVoicing[]
  children: ReactNode
}) {
  const { instrument } = useAppSettings()
  const [index, setIndex] = useState(0)
  const [strumKey, setStrumKey] = useState(0)
  const [dots, setDots] = usePersistentState<'degrees' | 'fingers'>('dots', 'fingers')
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
            <div className="flex items-center gap-2">
              <StrumBoard voicing={voicing} labels={labels} strumKey={strumKey} className="h-[min(270px,36svh)] min-w-0 flex-1 landscape:h-[min(340px,62svh)]" />
              <div className="flex w-[72px] shrink-0 flex-col gap-2">
                <StageButton label="Gratter" primary onClick={() => play(voicing, 0.03)}>
                  <ChevronsDown size={24} />
                </StageButton>
                <StageButton label="Arpège" onClick={() => play(voicing, 0.24)}>
                  <ListMusic size={22} />
                </StageButton>
                {hasFingers && (
                  <StageButton label={dots === 'fingers' ? 'Doigts' : 'Degrés'} onClick={() => setDots(dots === 'fingers' ? 'degrees' : 'fingers')}>
                    <Repeat2 size={22} />
                  </StageButton>
                )}
              </div>
            </div>
          </>
        ) : (
          <p className="py-16 text-center text-text-muted">
            Aucune position jouable trouvée. Essaie une autre fondamentale ou un autre type.
          </p>
        )}
      </section>

      <section className="mt-3 flex min-w-0 flex-col gap-4 landscape:mt-0">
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
                <ChordDiagram voicing={v} className="h-[66px]" />
                <span className="w-full truncate text-center text-[13px] font-medium">{v.name}</span>
              </button>
            ))}
          </div>
        )}
        {children}
      </section>
    </div>
  )
}

function StageButton({ label, primary, onClick, children }: { label: string; primary?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-[62px] flex-col items-center justify-center gap-0.5 rounded-md text-[13px] font-semibold transition-[background-color,transform] active:scale-95 ${
        primary ? 'bg-accent text-on-accent hover:bg-accent-strong' : 'bg-surface-2 text-text hover:bg-surface-3'
      }`}
    >
      {children}
      {label}
    </button>
  )
}
