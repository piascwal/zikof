import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { ChordDiagram } from '../components/fretboard/ChordDiagram'
import { StrumBoard } from '../components/fretboard/StrumBoard'
import { Chart } from '../components/jam/Chart'
import { MixRow } from '../components/jam/MixRow'
import { PageHeader } from '../components/layout/PageHeader'
import { StrumPatternView } from '../components/tempo/StrumPatternView'
import { ChipRow, PlayButton, TempoStepper } from '../components/ui/Controls'
import { RootPicker } from '../components/ui/RootPicker'
import { useAppSettings } from '../context/AppSettings'
import { useBand } from '../hooks/useBand'
import { isRoot, isTempo, remember, usePersistentState } from '../hooks/usePersistentState'
import type { BandMix } from '../lib/audio/band'
import { playChordMidis, type Tone } from '../lib/audio/engine'
import { JAM_TRACKS, keyNames, trackChords } from '../lib/music/jam'
import { RHYTHM_PATTERNS } from '../lib/music/rhythms'
import { getMode, scaleToneNames } from '../lib/music/scales'

const TRACK_OPTIONS = JAM_TRACKS.map((t) => ({ id: t.id, label: t.label }))
const PATTERN_OPTIONS = RHYTHM_PATTERNS.map((p) => ({ id: p.id, label: p.label }))

/** Jouer avec un groupe : batterie et basse tournent sur une grille, l'accord à venir est annoncé. */
export default function JamPage() {
  const { instrument, naming } = useAppSettings()
  const [root, setRoot] = usePersistentState<number>('jam-root', 9, isRoot)
  const [trackId, setTrackId] = usePersistentState('jam-progression', 'rock', (id) => JAM_TRACKS.some((t) => t.id === id))
  const track = JAM_TRACKS.find((t) => t.id === trackId)!
  // Réglages faits à la main sur ce morceau ; changer de morceau revient aux siens.
  const [custom, setCustom] = usePersistentState<{ track: string; pattern?: string; bpm?: number; tone?: Tone }>('jam-custom', { track: trackId })
  const own = custom.track === trackId ? custom : { track: trackId }
  const tweak = (change: Partial<typeof custom>) => setCustom({ ...own, ...change })
  const patternId = RHYTHM_PATTERNS.some((p) => p.id === own.pattern) ? own.pattern! : track.pattern
  const bpm = own.bpm && isTempo(own.bpm) ? own.bpm : track.bpm
  const tone = own.tone ?? track.tone
  const [mix, setMix] = usePersistentState<BandMix>('jam-mix', { drums: true, bass: true, guitar: true }, (m) => typeof m?.drums === 'boolean')
  const [selected, setSelected] = useState(0)
  const [previewKey, setPreviewKey] = useState(0)

  const chords = useMemo(() => trackChords(track, root, naming, instrument.id === 'guitar'), [track, root, naming, instrument])
  const band = useBand({ chords, patternId, bpm, mix, tone })

  const index = band.playing ? (band.barIndex ?? 0) : Math.min(selected, chords.length - 1)
  const chord = chords[index]
  const voicing = band.bars[index].voicing
  // Le prochain accord différent : dans un blues, le même peut durer quatre mesures.
  const ahead = chords.findIndex((_, i) => chords[(index + 1 + i) % chords.length].label !== chord.label) + 1
  const nextIndex = (index + ahead) % chords.length

  function preview(i: number) {
    setSelected(i)
    playChordMidis(band.bars[i].strings.filter((m) => m !== null))
    setPreviewKey((k) => k + 1)
  }

  function pickTrack(id: string) {
    band.stop()
    setTrackId(id)
    setSelected(0)
  }

  const solo = getMode(track.solo)

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader title="Jam" />
      <div className="mx-auto w-full max-w-5xl px-4 pb-3">
        <ChipRow label="Morceau" options={TRACK_OPTIONS} value={trackId} onChange={pickTrack} />
      </div>
      <div className="mx-auto grid w-full max-w-5xl flex-1 content-start gap-x-10 gap-y-4 px-4 pb-5 landscape:grid-cols-2">
        <section className="min-w-0">
          <div className="flex h-[84px] items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-[64px] font-black leading-[0.9]">{chord.label}</p>
              {band.count !== null && <p className="text-[17px] font-semibold text-lamp">Décompte : {band.count}</p>}
            </div>
            {band.bars[nextIndex].voicing && (
              <div className="flex shrink-0 items-center gap-2 text-text-muted">
                <p className="text-right text-[14px] leading-tight">
                  {ahead === 1 ? 'Ensuite' : `Dans ${ahead} mesures`}
                  <span className="block font-display text-[26px] font-extrabold text-text">{chords[nextIndex].label}</span>
                </p>
                <ChordDiagram voicing={band.bars[nextIndex].voicing} className="h-[80px]" />
              </div>
            )}
          </div>
          {voicing && (
            <StrumBoard
              voicing={voicing}
              labels={voicing.fingers?.map((f) => (f ? String(f) : null))}
              strumKey={band.strumKey + previewKey}
              className="mx-auto h-[min(230px,30svh)] w-full landscape:h-[min(300px,50svh)]"
            />
          )}
        </section>

        <section className="flex min-w-0 flex-col gap-4">
          <Chart bars={chords} index={index} disabled={band.playing} onSelect={preview} />
          <MixRow mix={mix} onMix={setMix} tone={tone} onTone={(t) => tweak({ tone: t })} />
          <div>
            <p className="mb-2 text-[15px] font-semibold text-text-muted">Tonalité</p>
            <RootPicker root={root} names={keyNames(track.minor, naming)} onChange={setRoot} label="Tonalité" />
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-[15px] font-semibold text-text-muted">Rythmique</p>
            <ChipRow label="Rythmique" options={PATTERN_OPTIONS} value={patternId} onChange={(id) => tweak({ pattern: id })} />
            <StrumPatternView steps={band.pattern.steps} current={band.stepInBar} />
          </div>
          <Link
            to="/gammes"
            onClick={() => {
              remember('scale-root', root)
              remember('scale-mode', track.solo)
              remember('scale-view', 'degrees')
            }}
            className="flex min-h-14 items-center gap-3 border-t border-border pt-3"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] text-text-muted">Pour improviser dessus</span>
              <span className="text-[17px] font-semibold">
                {scaleToneNames(root, track.solo, naming)[0]} {solo.label.toLowerCase()}
              </span>
            </span>
            <ArrowRight size={20} className="text-text-muted" />
          </Link>
        </section>
      </div>

      <div className="sticky bottom-0 border-t border-border bg-surface">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-2">
          <TempoStepper bpm={bpm} onChange={(v) => isTempo(v) && tweak({ bpm: v })} />
          <PlayButton playing={band.playing} onClick={band.toggle} size={60} label="Lancer le groupe" />
        </div>
      </div>
    </div>
  )
}
