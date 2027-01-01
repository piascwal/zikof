import { recall, remember } from '../../hooks/usePersistentState'
import type { Instrument } from '../instruments'

export interface CourseProgress {
  /** Leçons terminées. */
  done: string[]
  /** Leçon commencée, et l'étape où la reprendre. */
  current: { id: string; step: number } | null
  /** Record de changements d'accords en une minute, par enchaînement (`0-min_9-min`). */
  best: Record<string, number>
}

const EMPTY: CourseProgress = { done: [], current: null, best: {} }
const keyOf = (id: Instrument['id']) => `course-${id}`

export function loadProgress(id: Instrument['id']): CourseProgress {
  return recall(keyOf(id), EMPTY, (p) => Array.isArray(p?.done) && typeof p.best === 'object' && p.best !== null)
}

export function updateProgress(id: Instrument['id'], change: Partial<CourseProgress>): void {
  remember(keyOf(id), { ...loadProgress(id), ...change })
}

/** Jour local, en nombre de jours : change à minuit chez l'utilisateur. */
export function today(): number {
  const d = new Date()
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000)
}

const isDayList = (v: number[]) => Array.isArray(v) && v.every(Number.isInteger)
export const practiceDays = (): number[] => recall<number[]>('practice-days', [], isDayList)

/** Note qu'on a joué aujourd'hui. */
export function markPracticed(): void {
  const days = practiceDays()
  if (!days.includes(today())) remember('practice-days', [...days.slice(-400), today()])
}

/** Les sept jours de la semaine en cours, du lundi au dimanche. Le jour 0 (1er janvier 1970) était un jeudi. */
export function weekOf(day: number): number[] {
  const monday = day - ((day + 3) % 7)
  return Array.from({ length: 7 }, (_, i) => monday + i)
}
