import { noteName, pc, type NoteNaming, type PitchClass } from '../../lib/music/notes'
import { stepsBetween } from '../../lib/music/theory'

/** L'accord monté comme un mur d'amplis : une tête par note, l'écart entre chaque étage. */
export function ChordStackDiagram({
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
  const steps = stepsBetween(intervals)
  const order = intervals.map((_, i) => i).reverse()

  return (
    <div className="mx-auto w-full max-w-[300px]">
      {order.map((i) => (
        <div key={i}>
          <div className="grille flex h-16 items-center justify-between rounded-md border-2 border-border-strong px-4">
            <span className="font-display text-[32px] font-black leading-none">{noteName(pc(root + intervals[i]), naming)}</span>
            <span className={`rounded-sm px-2 py-0.5 text-[15px] font-bold ${i === 0 ? 'bg-accent text-on-accent' : 'bg-cream text-ink'}`}>
              {degrees[i]}
            </span>
          </div>
          {i > 0 && (
            <p className="py-1 text-center text-[14px] text-text-muted">
              {steps[i - 1]} {steps[i - 1] === '½' || steps[i - 1] === '1' || steps[i - 1] === '1½' ? 'ton' : 'tons'}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
