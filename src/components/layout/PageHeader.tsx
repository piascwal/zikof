import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, Mic, SlidersHorizontal } from 'lucide-react'
import { IconButton } from '../ui/Controls'
import { SettingsSheet } from './SettingsSheet'

/** Barre haute : titre, accordeur et réglages toujours à portée. */
export function PageHeader({
  title,
  subtitle,
  back,
}: {
  title: string
  /** Précision sous un titre qui change, comme les notes de l'accord affiché. */
  subtitle?: string
  back?: boolean
}) {
  const sheet = useRef<HTMLDialogElement>(null)

  return (
    <header className="safe-top">
      <div className={`mx-auto flex w-full max-w-5xl items-center gap-2 px-4 ${subtitle ? 'h-[76px]' : 'h-16'}`}>
        {back && (
          <Link
            to="/"
            aria-label="Retour à l'accueil"
            className="-ml-3 flex h-11 w-11 items-center justify-center text-text-muted hover:text-text landscape:hidden"
          >
            <ChevronLeft size={26} />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <h1 className={`truncate pb-1 font-display leading-none ${subtitle ? 'text-[40px] font-black' : 'text-[32px] font-extrabold'}`}>{title}</h1>
          {subtitle && <p className="-mt-1 truncate text-[15px] font-medium leading-tight text-text-muted">{subtitle}</p>}
        </div>
        <Link
          to="/accordeur"
          aria-label="Accordeur"
          title="Accordeur"
          className="flex h-11 w-11 items-center justify-center rounded-md bg-surface-2 text-text-muted hover:bg-surface-3 hover:text-text"
        >
          <Mic size={20} />
        </Link>
        <IconButton label="Réglages" onClick={() => sheet.current?.showModal()}>
          <SlidersHorizontal size={20} />
        </IconButton>
      </div>
      <SettingsSheet ref={sheet} />
    </header>
  )
}
