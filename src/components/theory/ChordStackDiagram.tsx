import { noteName, intervalLabel, pc, type NoteNaming, type PitchClass } from '../../lib/music/notes'
import { stepsBetween } from '../../lib/music/theory'

export function ChordStackDiagram({
  root,
  intervals,
  naming,
}: {
  root: PitchClass
  intervals: number[]
  naming: NoteNaming
}) {
  const steps = stepsBetween(intervals)
  const order = intervals.map((_, i) => i).reverse() // top = highest note

  return (
    <div className="flex flex-col items-center py-2">
      {order.map((idx) => (
        <div key={idx} className="flex flex-col items-center">
          <div className="flex h-11 w-20 flex-col items-center justify-center rounded-lg border border-border-strong bg-surface-3">
            <span className="text-[14px] font-semibold leading-none text-text">
              {noteName(pc(root + intervals[idx]), naming)}
            </span>
            <span className="mt-1 text-[9px] leading-none text-text-faint">{intervalLabel(intervals[idx])}</span>
          </div>
          {idx > 0 && (
            <div className="flex flex-col items-center">
              <div className="h-2.5 w-px bg-border-strong" />
              <span className="my-0.5 whitespace-nowrap rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent-strong">
                {steps[idx - 1]}t
              </span>
              <div className="h-2.5 w-px bg-border-strong" />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
