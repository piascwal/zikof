import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { usePersistentState } from '../hooks/usePersistentState'
import { INSTRUMENTS, type Instrument } from '../lib/instruments'
import { setTimbre, setTone as setEngineTone, type Tone } from '../lib/audio/engine'
import type { NoteNaming } from '../lib/music/notes'

interface AppSettings {
  instrument: Instrument
  setInstrumentId: (id: Instrument['id']) => void
  naming: NoteNaming
  setNaming: (n: NoteNaming) => void
  tone: Tone
  setTone: (t: Tone) => void
}

const AppSettingsContext = createContext<AppSettings | null>(null)

export function AppSettingsProvider({ children }: { children: ReactNode }) {
  const [instrumentId, setInstrumentId] = usePersistentState<Instrument['id']>('instrument', 'guitar', (id) => id in INSTRUMENTS)
  const [naming, setNaming] = usePersistentState<NoteNaming>('naming', 'letters', (n) => n === 'letters' || n === 'solfege')
  const [tone, setTone] = usePersistentState<Tone>('tone', 'clean', (t) => t === 'clean' || t === 'crunch')

  useEffect(() => {
    document.documentElement.dataset.instrument = instrumentId
    setTimbre(instrumentId === 'ukulele' ? 'nylon' : 'steel')
  }, [instrumentId])

  useEffect(() => {
    setEngineTone(tone)
  }, [tone])

  const value: AppSettings = {
    instrument: INSTRUMENTS[instrumentId],
    setInstrumentId,
    naming,
    setNaming,
    tone,
    setTone,
  }

  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>
}

// eslint-disable-next-line react/only-export-components
export function useAppSettings(): AppSettings {
  const ctx = useContext(AppSettingsContext)
  if (!ctx) throw new Error('useAppSettings must be used within AppSettingsProvider')
  return ctx
}
