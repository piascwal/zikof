import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { NavBar } from './NavBar'

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    main.current?.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex h-svh flex-col bg-bg text-text landscape:flex-row">
      {/* Une leçon occupe tout l'écran, comme une séance. */}
      {!pathname.startsWith('/lecon/') && <NavBar path={pathname} />}
      <main ref={main} className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
        {children}
      </main>
    </div>
  )
}
