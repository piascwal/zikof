export const NOTE_NAMES = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B',
] as const

export const NOTE_NAMES_FLAT = [
  'C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B',
] as const

export type PitchClass = number

export function pc(n: number): PitchClass {
  return ((n % 12) + 12) % 12
}

export function noteName(p: PitchClass, preferFlat = false): string {
  return (preferFlat ? NOTE_NAMES_FLAT : NOTE_NAMES)[pc(p)]
}

/** MIDI note number for each open string, low to high (E2 A2 D3 G3 B3 E4). */
export const STANDARD_TUNING = [40, 45, 50, 55, 59, 64] as const
export const STRING_LABELS = ['E', 'A', 'D', 'G', 'B', 'e'] as const

export function stringPitchClass(stringIndex: number): PitchClass {
  return pc(STANDARD_TUNING[stringIndex])
}

export function fretMidi(stringIndex: number, fret: number): number {
  return STANDARD_TUNING[stringIndex] + fret
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

export function intervalLabel(semitones: number): string {
  const labels: Record<number, string> = {
    0: 'R', 1: 'b2', 2: '2', 3: 'b3', 4: '3', 5: '4', 6: 'b5',
    7: '5', 8: '#5', 9: '6', 10: 'b7', 11: '7', 14: '9', 17: '11', 21: '13',
  }
  return labels[semitones] ?? String(semitones)
}
