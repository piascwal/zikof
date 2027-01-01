import { useRef } from 'react'
import { Minus, Plus } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { Knob } from '../components/tempo/Knob'
import { TempoSwitch } from '../components/tempo/TempoSwitch'
import { Button, IconButton, PlayButton, Segmented } from '../components/ui/Controls'
import { isTempo, usePersistentState } from '../hooks/usePersistentState'
import { useSequencer } from '../hooks/useSequencer'
import { playClick } from '../lib/audio/engine'

const SIGNATURES = [2, 3, 4, 5, 6].map((n) => ({ id: n, label: `${n}/4` }))
const SUBDIVISIONS = [
  { id: 1, label: 'Noires' },
  { id: 2, label: 'Croches' },
  { id: 3, label: 'Triolets' },
  { id: 4, label: 'Doubles' },
]

const TEMPO_NAMES: [number, string][] = [
  [60, 'Largo'],
  [76, 'Adagio'],
  [108, 'Andante'],
  [120, 'Moderato'],
  [168, 'Allegro'],
  [200, 'Presto'],
]

function tempoName(bpm: number) {
  return TEMPO_NAMES.find(([below]) => bpm < below)?.[1] ?? 'Prestissimo'
}

export default function MetronomePage() {
  const [bpm, setBpm] = usePersistentState<number>('metro-bpm', 100, isTempo)
  const [beats, setBeats] = usePersistentState<number>('metro-beats', 4, (n) => n >= 2 && n <= 6)
  const [subdivision, setSubdivision] = usePersistentState<number>('metro-sub', 1, (n) => [1, 2, 3, 4].includes(n))
  const taps = useRef<number[]>([])

  const { playing, step, toggle } = useSequencer({
    bpm,
    totalSteps: beats * subdivision,
    subdivision,
    onStep: (s, time) => playClick(time, s === 0 ? 'accent' : s % subdivision === 0 ? 'beat' : 'sub'),
  })
  const beat = step < 0 ? -1 : Math.floor(step / subdivision)

  const change = (v: number) => setBpm(Math.min(240, Math.max(30, v)))

  function tap() {
    const now = performance.now()
    const recent = taps.current.at(-1)
    taps.current = recent !== undefined && now - recent < 2200 ? [...taps.current.slice(-5), now] : [now]
    const t = taps.current
    if (t.length >= 2) change(Math.round((60000 * (t.length - 1)) / (now - t[0])))
  }

  return (
    <>
      <PageHeader title="Tempo" />
      <TempoSwitch value="/metronome" />
      <div className="mx-auto grid w-full max-w-5xl items-center gap-x-10 gap-y-4 px-4 pb-6 landscape:grid-cols-2">
        <div className="flex flex-col items-center">
          <div className="flex w-full items-center justify-between">
            <IconButton label="Un battement de moins" onClick={() => change(bpm - 1)}>
              <Minus size={22} />
            </IconButton>
            <div className="text-center">
              <p className="font-display text-[92px] font-black leading-[0.85] tabular-nums">{bpm}</p>
              <p className="mt-1 text-[16px] font-medium text-text-muted">bpm, {tempoName(bpm)}</p>
            </div>
            <IconButton label="Un battement de plus" onClick={() => change(bpm + 1)}>
              <Plus size={22} />
            </IconButton>
          </div>
          <Knob label="Tempo" value={bpm} min={30} max={240} onChange={change} className="mt-1 w-[min(250px,31svh)] landscape:w-[min(250px,46svh)]" />
        </div>

        <div className="flex flex-col gap-4">
          <div className="grille flex h-12 items-center justify-center gap-5 rounded-md" aria-hidden="true">
            {Array.from({ length: beats }, (_, i) => (
              <Lamp key={i} on={i === beat} accent={i === 0} />
            ))}
          </div>
          <div className="flex items-center justify-between gap-4">
            <Button className="h-14 flex-1" onClick={tap}>
              Taper le tempo
            </Button>
            <PlayButton playing={playing} onClick={toggle} size={68} label="Démarrer le métronome" />
          </div>
          <Segmented label="Mesure" options={SIGNATURES} value={beats} onChange={setBeats} />
          <Segmented label="Subdivision" options={SUBDIVISIONS} value={subdivision} onChange={setSubdivision} />
        </div>
      </div>
    </>
  )
}

/** Voyant d'ampli. Le premier temps est en couleur d'accent. */
function Lamp({ on, accent }: { on: boolean; accent: boolean }) {
  const color = accent ? 'var(--color-accent)' : 'var(--color-lamp)'
  return (
    <span
      className="h-6 w-6 rounded-full border-[3px] border-[#8d8475]"
      style={{
        background: on ? color : `color-mix(in srgb, ${color} 22%, #120c0a)`,
        boxShadow: on ? `0 0 18px 3px ${color}` : 'none',
      }}
    />
  )
}
