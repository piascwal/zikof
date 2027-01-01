import { useMemo, useState } from 'react'
import { ChordDiagram } from '../components/fretboard/ChordDiagram'
import { StrumBoard } from '../components/fretboard/StrumBoard'
import { PageHeader } from '../components/layout/PageHeader'
import { StrumPatternView } from '../components/tempo/StrumPatternView'
import { ChipRow, PlayButton, TempoStepper } from '../components/ui/Controls'
import { RootPicker } from '../components/ui/RootPicker'
import { useAppSettings } from '../context/AppSettings'
import { isRoot, isTempo, usePersistentState } from '../hooks/usePersistentState'
import { useSequencer } from '../hooks/useSequencer'
import { playChordMidis, strum } from '../lib/audio/engine'
import { degreePerString, voicingMidis } from '../lib/labels'
import { chordLabel, getVoicings } from '../lib/music/chords'
import { pc } from '../lib/music/notes'
import { RHYTHM_PATTERNS } from '../lib/music/rhythms'
import { MAJOR_SCALE_DEGREES, PROGRESSIONS } from '../lib/music/theory'
import { TRIAD_QUALITIES } from '../lib/music/triads'

const PROGRESSION_OPTIONS = PROGRESSIONS.map((p) => ({ id: p.id, label: p.style }))
const PATTERN_OPTIONS = RHYTHM_PATTERNS.map((p) => ({ id: p.id, label: p.label }))

/** Jouer une suite d'accords en boucle, une mesure par accord, en voyant venir le suivant. */
export default function JamPage() {
  const { instrument, naming } = useAppSettings()
  const [root, setRoot] = usePersistentState<number>('jam-root', 7, isRoot)
  const [progressionId, setProgressionId] = usePersistentState('jam-progression', 'pop', (id) => PROGRESSIONS.some((p) => p.id === id))
  const [patternId, setPatternId] = usePersistentState('jam-pattern', 'pop', (id) => RHYTHM_PATTERNS.some((p) => p.id === id))
  const [bpm, setBpm] = usePersistentState<number>('jam-bpm', 80, isTempo)
  const [selected, setSelected] = useState(0)
  const [strumKey, setStrumKey] = useState(0)

  const progression = PROGRESSIONS.find((p) => p.id === progressionId)!
  const pattern = RHYTHM_PATTERNS.find((p) => p.id === patternId)!
  const perBar = pattern.steps.length

  const chords = useMemo(
    () =>
      progression.degreeIndices.map((di) => {
        const degree = MAJOR_SCALE_DEGREES[di]
        const chordRoot = pc(root + degree.semitones)
        const voicing = getVoicings(instrument, chordRoot, degree.quality)[0]
        const midis = voicing ? voicingMidis(instrument.tuning, voicing.frets).filter((m) => m !== null) : []
        return { root: chordRoot, roman: degree.roman, quality: degree.quality, voicing, midis, label: chordLabel(chordRoot, degree.quality, naming) }
      }),
    [progression, root, instrument, naming],
  )

  const { playing, step, toggle } = useSequencer({
    bpm,
    totalSteps: chords.length * perBar,
    subdivision: 2,
    onStep: (s, time) => {
      const stroke = pattern.steps[s % perBar]
      const chord = chords[Math.floor(s / perBar)]
      if (!chord || stroke === undefined || stroke === '-') return
      strum(chord.midis, time, stroke === 'D')
      setStrumKey((k) => k + 1)
    },
  })

  const index = (playing && step >= 0 ? Math.floor(step / perBar) : selected) % chords.length
  const chord = chords[index]
  const next = chords[(index + 1) % chords.length]

  function preview(i: number) {
    setSelected(i)
    playChordMidis(chords[i].midis)
    setStrumKey((k) => k + 1)
  }

  return (
    <>
      <PageHeader title="Jam" />
      <div className="mx-auto grid w-full max-w-5xl gap-x-10 gap-y-5 px-4 pb-6 landscape:grid-cols-2">
        <section className="min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-[72px] font-black leading-[0.9]">{chord.label}</p>
              <p className="mt-1 text-[16px] font-medium text-text-muted">degré {chord.roman}</p>
            </div>
            {next.voicing && (
              <div className="flex shrink-0 items-center gap-2 text-text-muted">
                <p className="text-right text-[14px] leading-tight">
                  Ensuite
                  <span className="block font-display text-[26px] font-extrabold text-text">{next.label}</span>
                </p>
                <ChordDiagram voicing={next.voicing} className="h-[84px]" />
              </div>
            )}
          </div>
          {chord.voicing && (
            <StrumBoard
              voicing={chord.voicing}
              labels={degreePerString(instrument.tuning, chord.voicing.frets, chord.root, TRIAD_QUALITIES.find((q) => q.id === chord.quality)!)}
              strumKey={strumKey}
              className="mx-auto h-[min(250px,36svh)] w-full"
            />
          )}
        </section>

        <section className="flex min-w-0 flex-col gap-4">
          <div className="flex gap-1.5">
            {chords.map((c, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={i === index}
                disabled={playing}
                onClick={() => preview(i)}
                className={`flex h-16 min-w-0 flex-1 flex-col items-center justify-center rounded transition-colors ${
                  i === index ? 'bg-lamp text-ink' : 'bg-surface-2 text-text hover:bg-surface-3'
                }`}
              >
                <span className="font-display text-[24px] font-extrabold leading-none">{c.label}</span>
                <span className={`mt-1 text-[13px] font-medium ${i === index ? '' : 'text-text-faint'}`}>{c.roman}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-4">
            <TempoStepper bpm={bpm} onChange={(v) => isTempo(v) && setBpm(v)} />
            <PlayButton playing={playing} onClick={toggle} size={76} label="Lancer le jam" />
          </div>
          <StrumPatternView steps={pattern.steps} current={step < 0 ? -1 : step % perBar} />
          <ChipRow
            label="Progression"
            options={PROGRESSION_OPTIONS}
            value={progressionId}
            onChange={(id) => {
              setProgressionId(id)
              setSelected(0)
            }}
          />
          <ChipRow label="Rythmique" options={PATTERN_OPTIONS} value={patternId} onChange={setPatternId} />
          <RootPicker root={root} onChange={setRoot} label="Tonalité" />
        </section>
      </div>
    </>
  )
}
