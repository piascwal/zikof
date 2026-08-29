export const NOTE_NAMES = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B',
] as const

export const NOTE_NAMES_SOLFEGE = [
  'Do', 'Do#', 'Ré', 'Ré#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si',
] as const

export type NoteNaming = 'letters' | 'solfege'
export type PitchClass = number

export function pc(n: number): PitchClass {
  return ((n % 12) + 12) % 12
}

export function noteName(p: PitchClass, naming: NoteNaming = 'letters'): string {
  return (naming === 'solfege' ? NOTE_NAMES_SOLFEGE : NOTE_NAMES)[pc(p)]
}

export function fretMidi(tuning: number[], stringIndex: number, fret: number): number {
  return tuning[stringIndex] + fret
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
