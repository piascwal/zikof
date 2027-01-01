import { noteName, pc, type NoteNaming, type PitchClass } from '../../lib/music/notes'

/** Règle graduée en demi-tons : les notes retenues y sont allumées, les écarts se voient. */
export function IntervalRuler({
  root,
  intervals,
  degrees,
  naming,
}: {
  root: PitchClass
  intervals: number[]
  degrees: string[]
  naming: NoteNaming
}) {
  const last = Math.max(12, ...intervals)
  return (
    <div className="flex gap-[3px]" aria-hidden="true">
      {Array.from({ length: last + 1 }, (_, semitone) => {
        const i = intervals.indexOf(semitone)
        const on = i >= 0
        return (
          <div key={semitone} className="min-w-0 flex-1 text-center">
            <div
              className={`flex h-9 items-center justify-center rounded-sm font-display text-[14px] font-extrabold leading-none tracking-tight ${
                on ? (semitone === 0 ? 'bg-accent text-on-accent' : 'bg-cream text-ink') : 'bg-surface-2'
              }`}
            >
              {on && noteName(pc(root + semitone), naming)}
            </div>
            <span className="text-[13px] font-semibold text-text-muted">{on ? degrees[i] : ''}</span>
          </div>
        )
      })}
    </div>
  )
}
