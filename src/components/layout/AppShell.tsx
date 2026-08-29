import type { ReactNode } from 'react'
import { NavBar } from './NavBar'

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-svh flex-col bg-bg text-text landscape:flex-row">
      <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
      <NavBar />
    </div>
  )
}
