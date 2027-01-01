import { useRef, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronLeft, Gauge, SlidersHorizontal } from 'lucide-react'
import { IconButton } from '../ui/Controls'
import { SettingsSheet } from './SettingsSheet'

/** Barre haute : titre, accordeur et réglages toujours à portée. */
export function PageHeader({
  title,
  subtitle,
  back,
  lead,
}: {
  title: string
  /** Précision sous un titre qui change, comme les notes de l'accord affiché. */
  subtitle?: string
  back?: boolean
  /** Remplace le titre à l'écran ; il reste annoncé aux lecteurs d'écran. */
  lead?: ReactNode
}) {
  const navigate = useNavigate()
  const { key } = useLocation()
  const sheet = useRef<HTMLDialogElement>(null)

  return (
    <header className="safe-top">
      <div className={`mx-auto flex w-full max-w-5xl items-center gap-2 px-4 ${subtitle ? 'h-[76px]' : 'h-16'}`}>
        {back && (
          <Link
            to="/"
            aria-label="Retour"
            onClick={(e) => {
              // Revient d'où l'on vient (une leçon, par exemple) ; ouvert directement, va à l'accueil.
              if (key === 'default') return
              e.preventDefault()
              navigate(-1)
            }}
            className="-ml-3 flex h-11 w-11 items-center justify-center text-text-muted hover:text-text landscape:hidden"
          >
            <ChevronLeft size={26} />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          {lead}
          <h1 className={`${lead ? 'sr-only' : ''} truncate pb-1 font-display leading-none ${subtitle ? 'text-[40px] font-black' : 'text-[32px] font-extrabold'}`}>{title}</h1>
          {subtitle && <p className="-mt-1 truncate text-[15px] font-medium leading-tight text-text-muted">{subtitle}</p>}
        </div>
        <Link
          to="/accordeur"
          aria-label="Accordeur"
          title="Accordeur"
          className="flex h-11 w-11 items-center justify-center rounded-md bg-surface-2 text-text-muted hover:bg-surface-3 hover:text-text"
        >
          <Gauge size={21} />
        </Link>
        <IconButton label="Réglages" onClick={() => sheet.current?.showModal()}>
          <SlidersHorizontal size={20} />
        </IconButton>
      </div>
      <SettingsSheet ref={sheet} />
    </header>
  )
}
