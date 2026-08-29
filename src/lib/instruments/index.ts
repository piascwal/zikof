import { GUITAR } from './guitar'
import { UKULELE } from './ukulele'
import type { Instrument } from './types'

export type { Instrument } from './types'

export const INSTRUMENTS: Record<Instrument['id'], Instrument> = {
  guitar: GUITAR,
  ukulele: UKULELE,
}

export const INSTRUMENT_LIST = Object.values(INSTRUMENTS)
