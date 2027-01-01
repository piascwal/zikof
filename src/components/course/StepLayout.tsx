import type { ReactNode } from 'react'
import { Button } from '../ui/Controls'

/** Mise en page commune : consigne, exercice, puis le bouton pour continuer, toujours au même endroit. */
export function StepLayout({
  title,
  tip,
  children,
  action,
  onAction,
  quiet,
  transport,
  count = null,
}: {
  title: string
  tip: ReactNode
  children: ReactNode
  action: string
  onAction: () => void
  /** Continuer n'est pas encore le geste attendu : le bouton reste discret. */
  quiet?: boolean
  /** Tempo et lecture, gardés sous le pouce à côté du bouton. */
  transport?: ReactNode
  /** Temps du décompte avant que le groupe parte. */
  count?: number | null
}) {
  return (
    <>
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 pb-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-display text-[36px] font-black leading-none">{title}</h1>
            {count !== null && <p className="shrink-0 font-display text-[36px] font-black leading-none text-lamp">{count}</p>}
          </div>
          <p className="mt-2 max-w-[60ch] text-[16px] leading-snug text-text-muted">{tip}</p>
        </div>
        {children}
      </div>
      <div className="sticky bottom-0 border-t border-border bg-surface safe-bottom">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-2.5 px-4 py-2.5">
          {transport}
          <Button variant={quiet ? 'quiet' : 'primary'} className="h-14 min-w-0 flex-1 px-3 text-[17px]" onClick={onAction}>
            {action}
          </Button>
        </div>
      </div>
    </>
  )
}
