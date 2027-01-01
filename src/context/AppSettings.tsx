import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { INSTRUMENTS, type Instrument } from '../lib/instruments'
import { setTimbre, setTone as setEngineTone, type Tone } from '../lib/audio/engine'
import type { NoteNaming } from '../lib/music/notes'

const INSTRUMENT_KEY = 'zikof-instrument'
const NAMING_KEY = 'zikof-naming'
const TONE_KEY = 'zikof-tone'

interface AppSettings {
  instrument: Instrument
  setInstrumentId: (id: Instrument['id']) => void
  naming: NoteNaming
  setNaming: (n: NoteNaming) => void
  tone: Tone
  setTone: (t: Tone) => void
}

const AppSettingsContext = createContext<AppSettings | null>(null)

function readInstrumentId(): Instrument['id'] {
  return localStorage.getItem(INSTRUMENT_KEY) === 'ukulele' ? 'ukulele' : 'guitar'
}

function readNaming(): NoteNaming {
  return localStorage.getItem(NAMING_KEY) === 'solfege' ? 'solfege' : 'letters'
}

function readTone(): Tone {
  return localStorage.getItem(TONE_KEY) === 'crunch' ? 'crunch' : 'clean'
}

export function AppSettingsProvider({ children }: { children: ReactNode }) {
  const [instrumentId, setInstrumentId] = useState<Instrument['id']>(readInstrumentId)
  const [naming, setNaming] = useState<NoteNaming>(readNaming)
  const [tone, setTone] = useState<Tone>(readTone)

  useEffect(() => {
    localStorage.setItem(INSTRUMENT_KEY, instrumentId)
    document.documentElement.dataset.instrument = instrumentId
    setTimbre(instrumentId === 'ukulele' ? 'nylon' : 'steel')
  }, [instrumentId])

  useEffect(() => {
    localStorage.setItem(NAMING_KEY, naming)
  }, [naming])

  useEffect(() => {
    localStorage.setItem(TONE_KEY, tone)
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
