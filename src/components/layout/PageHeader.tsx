import type { ReactNode } from 'react'

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
}) {
  return (
    <header className="safe-top flex items-center justify-between gap-3 border-b border-border px-4 py-3.5 landscape:px-5">
      <div className="min-w-0">
        <h1 className="truncate text-[15px] font-semibold tracking-tight text-text">{title}</h1>
        {subtitle && <p className="truncate text-[12px] text-text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  )
}
