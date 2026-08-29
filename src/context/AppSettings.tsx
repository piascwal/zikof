import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { INSTRUMENTS, type Instrument } from '../lib/instruments'
import type { NoteNaming } from '../lib/music/notes'

const INSTRUMENT_KEY = 'zikof-instrument'
const NAMING_KEY = 'zikof-naming'

interface AppSettings {
  instrument: Instrument
  setInstrumentId: (id: Instrument['id']) => void
  naming: NoteNaming
  setNaming: (n: NoteNaming) => void
}

const AppSettingsContext = createContext<AppSettings | null>(null)

function readInstrumentId(): Instrument['id'] {
  const stored = localStorage.getItem(INSTRUMENT_KEY)
  return stored === 'ukulele' ? 'ukulele' : 'guitar'
}

function readNaming(): NoteNaming {
  return localStorage.getItem(NAMING_KEY) === 'solfege' ? 'solfege' : 'letters'
}

export function AppSettingsProvider({ children }: { children: ReactNode }) {
  const [instrumentId, setInstrumentId] = useState<Instrument['id']>(readInstrumentId)
  const [naming, setNaming] = useState<NoteNaming>(readNaming)

  useEffect(() => {
    localStorage.setItem(INSTRUMENT_KEY, instrumentId)
    document.documentElement.dataset.instrument = instrumentId
  }, [instrumentId])

  useEffect(() => {
    localStorage.setItem(NAMING_KEY, naming)
  }, [naming])

  const value: AppSettings = {
    instrument: INSTRUMENTS[instrumentId],
    setInstrumentId,
    naming,
    setNaming,
  }

  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>
}

export function useAppSettings(): AppSettings {
  const ctx = useContext(AppSettingsContext)
  if (!ctx) throw new Error('useAppSettings must be used within AppSettingsProvider')
  return ctx
}
