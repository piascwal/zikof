import { describe, expect, it } from 'vitest'
import { INSTRUMENT_LIST } from '../instruments'
import { GROOVES, bassNote } from '../audio/band'
import { placement, scaleBox } from '../labels'
import { getVoicings } from '../music/chords'
import { CHORD_QUALITIES, getQuality } from '../music/chordTypes'
import { JAM_TRACKS, keyNames, trackChords } from '../music/jam'
import { pc } from '../music/notes'
import { RHYTHM_PATTERNS } from '../music/rhythms'
import { getMode } from '../music/scales'
import { PROGRESSIONS } from '../music/theory'
import { lessonsFor, type LessonChord } from './lessons'
import { weekOf } from './progress'

const labels = (id: string, key: number, power = true) =>
  trackChords(JAM_TRACKS.find((t) => t.id === id)!, key, 'letters', power).map((c) => c.label)

describe('lessons', () => {
  for (const instrument of INSTRUMENT_LIST) {
    const lessons = lessonsFor(instrument.id)

    it(`${instrument.id}: every chord is taught before it is played or changed to`, () => {
      const known = new Set<string>()
      const missing: string[] = []
      for (const lesson of lessons) {
        const need = (c: LessonChord) => known.has(c.join()) || missing.push(`${lesson.id} ${c.join()}`)
        for (const step of lesson.steps) {
          if (step.kind === 'chord') known.add(step.chord.join())
          if (step.kind === 'change') [step.from, step.to].forEach(need)
          if (step.kind === 'band') step.bars.forEach(need)
        }
      }
      expect(missing).toEqual([])
    })

    it(`${instrument.id}: chords sit in the first five frets, with a finger on each fretted string`, () => {
      for (const step of lessons.flatMap((l) => l.steps)) {
        if (step.kind !== 'chord') continue
        const v = getVoicings(instrument, ...step.chord)[0]
        v.frets.forEach((f, i) => {
          if (f === 'x') return
          expect(f).toBeLessThanOrEqual(5)
          expect(v.fingers![i] !== null).toBe(f > 0)
        })
      }
    })

    it(`${instrument.id}: patterns and scales exist, ids are unique`, () => {
      for (const step of lessons.flatMap((l) => l.steps)) {
        if (step.kind === 'band') expect(RHYTHM_PATTERNS.map((p) => p.id)).toContain(step.pattern)
        if (step.kind === 'scale') expect(scaleBox(instrument, step.root, step.mode, step.position).notes.length).toBeGreaterThan(5)
      }
      expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length)
    })
  }

  it('says where to put each finger', () => {
    const text = (root: number, quality: string) => placement(getVoicings(INSTRUMENT_LIST[0], root, quality)[0]).map((l) => l.text)
    expect(text(4, 'min')).toEqual(['Majeur : corde 5, case 2', 'Annulaire : corde 4, case 2'])
    expect(text(2, 'maj')).toEqual(['Index : corde 3, case 2', 'Majeur : corde 1, case 2', 'Annulaire : corde 2, case 3', 'Ne joue pas les cordes 6 et 5'])
    expect(text(5, 'maj')[0]).toBe('Index : en barré, cordes 6 à 1, case 1')
  })

  it('starts the week on Monday', () => {
    const friday = Date.UTC(2027, 0, 1) / 86_400_000
    expect(weekOf(friday)[0]).toBe(Date.UTC(2026, 11, 28) / 86_400_000)
    expect(weekOf(friday + 2)).toEqual(weekOf(friday))
    expect(weekOf(friday + 3)).not.toEqual(weekOf(friday))
  })
})

describe('jam', () => {
  it('plays the expected chords', () => {
    expect(labels('bluesrock', 9).join(' ')).toBe('A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7')
    expect(labels('rock', 4)).toEqual(['E5', 'D5', 'A5', 'E5'])
    expect(labels('rockminor', 9)).toEqual(['Am', 'F', 'C', 'G'])
    expect(labels('andalusian', 9)).toEqual(['Am', 'G', 'F', 'E'])
    expect(labels('rockminor', 0)).toEqual(['Cm', 'Ab', 'Eb', 'Bb'])
    expect(labels('balladpunk', 0, false)).toEqual(['Am', 'F', 'C', 'G'])
    expect(keyNames(true, 'letters')[1]).toBe('C#')
    expect(keyNames(false, 'letters')[1]).toBe('Db')
  })

  it('covers every progression linked from the theory page', () => {
    for (const p of PROGRESSIONS) expect(JAM_TRACKS.map((t) => t.id)).toContain(p.id)
    for (const t of JAM_TRACKS) {
      expect(RHYTHM_PATTERNS.map((p) => p.id)).toContain(t.pattern)
      expect(getMode(t.solo).id).toBe(t.solo)
    }
  })

  it('has a groove as long as each rhythm', () => {
    for (const { id, steps } of RHYTHM_PATTERNS) {
      const { kick, snare, cymbal, bass } = GROOVES[id]
      for (const line of [kick, snare, cymbal, bass]) expect(line, id).toHaveLength(steps.length)
    }
  })

  it('keeps the bass on chord tones', () => {
    for (const q of CHORD_QUALITIES) {
      const { intervals } = getQuality(q.id)
      const tones = intervals.map((iv) => pc(iv))
      expect(pc(bassNote('R', 9, intervals))).toBe(9)
      if (tones.includes(3) || tones.includes(4)) expect(tones).toContain(pc(bassNote('3', 9, intervals) - 9))
      if (tones.some((t) => t >= 6 && t <= 8)) expect(tones).toContain(pc(bassNote('5', 9, intervals) - 9))
    }
  })
})
