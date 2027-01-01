import { useEffect, useState } from 'react'

const PREFIX = 'zikof-'

function read<T>(key: string, fallback: T, isValid?: (v: T) => boolean): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw === null) return fallback
    const value = JSON.parse(raw) as T
    return isValid && !isValid(value) ? fallback : value
  } catch {
    return fallback
  }
}

/** Écrit une valeur qu'un autre écran relira en s'ouvrant (ex. l'accueil qui prépare un accord). */
export function remember(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* stockage plein ou bloqué : on continue sans mémoriser */
  }
}

/** useState mémorisé sur l'appareil. `isValid` écarte une valeur devenue obsolète. */
export function usePersistentState<T>(key: string, fallback: T, isValid?: (v: T) => boolean) {
  const [value, setValue] = useState<T>(() => read(key, fallback, isValid))
  useEffect(() => remember(key, value), [key, value])
  return [value, setValue] as const
}

export const isRoot = (v: number) => Number.isInteger(v) && v >= 0 && v < 12
export const isTempo = (v: number) => Number.isFinite(v) && v >= 30 && v <= 240
