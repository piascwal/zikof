import { noteName, pc, intervalLabel, type NoteNaming, type PitchClass } from '../../lib/music/notes'
import { stepsBetween } from '../../lib/music/theory'

export function IntervalStrip({
  root,
  intervals,
  naming,
}: {
  root: PitchClass
  intervals: number[]
  naming: NoteNaming
}) {
  const steps = stepsBetween(intervals)

  return (
    <div className="flex items-center overflow-x-auto py-1">
      {intervals.map((iv, i) => (
        <div key={i} className="flex shrink-0 items-center">
          <div className="flex flex-col items-center gap-0.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-3 text-[12px] font-semibold text-text">
              {noteName(pc(root + iv), naming)}
            </span>
            <span className="text-[9.5px] font-medium text-text-faint">{intervalLabel(iv)}</span>
          </div>
          {i < intervals.length - 1 && (
            <span className="mx-1.5 shrink-0 whitespace-nowrap rounded-full bg-accent-soft px-1.5 py-0.5 text-[9.5px] font-medium text-accent-strong">
              {steps[i]}t
            </span>
          )}
        </div>
      ))}
    </div>
  )
}
