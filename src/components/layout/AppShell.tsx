import type { ReactNode } from 'react'
import { NavBar } from './NavBar'
import { SettingsBar } from './SettingsBar'

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-svh flex-col bg-bg text-text landscape:flex-row">
      <NavBar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <SettingsBar />
        <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
