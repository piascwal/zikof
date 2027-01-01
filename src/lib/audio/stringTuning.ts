export interface StringReading {
  /** Corde visée. */
  stringIndex: number
  /** Écart à la note de cette corde, pas à la note la plus proche : -200 = un ton trop bas. */
  cents: number
}

/**
 * Situe une fréquence par rapport aux cordes de l'instrument. Un mi grave
 * tombé en ré est « un ton trop bas », et non un ré juste.
 * `locked` impose une corde, pour une corde neuve encore très détendue.
 */
export function readString(frequency: number, tuning: number[], locked: number | null = null): StringReading {
  const midi = 69 + 12 * Math.log2(frequency / 440)
  const distance = (i: number) => Math.abs(midi - tuning[i])
  const stringIndex = locked ?? tuning.reduce((best, _, i) => (distance(i) < distance(best) ? i : best), 0)
  return { stringIndex, cents: (midi - tuning[stringIndex]) * 100 }
}
