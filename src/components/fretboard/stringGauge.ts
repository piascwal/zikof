/** Calibre visuel d'une corde, de la plus grave (0) à la plus aiguë. */
export function stringGauge(i: number, count: number): { width: number; wound: boolean } {
  if (count <= 4) return { width: [2.2, 3, 2.6, 2][i] ?? 2.2, wound: false }
  return { width: 4.4 - i * 0.56, wound: i < 3 }
}
