import { useMemo } from 'react'
import { ChordKindSwitch } from '../components/fretboard/ChordKindSwitch'
import { ChordStage } from '../components/fretboard/ChordStage'
import { PageHeader } from '../components/layout/PageHeader'
import { Segmented } from '../components/ui/Controls'
import { RootPicker } from '../components/ui/RootPicker'
import { useAppSettings } from '../context/AppSettings'
import { isRoot, usePersistentState } from '../hooks/usePersistentState'
import { chordRootNames, spaced, stringNames } from '../lib/labels'
import { chordLabel } from '../lib/music/chords'
import { TRIAD_QUALITIES, findTriadVoicing, getStringSets, triadToneNames } from '../lib/music/triads'

const QUALITY_OPTIONS = TRIAD_QUALITIES.map((q) => ({ id: q.id, label: q.label }))
const INVERSIONS = [
  { id: 0, label: 'Fondamentale' },
  { id: 1, label: '1er renv.' },
  { id: 2, label: '2e renv.' },
] as const

export default function TriadsPage() {
  const { instrument, naming } = useAppSettings()
  const [root, setRoot] = usePersistentState<number>('chord-root', 0, isRoot)
  const [qualityId, setQualityId] = usePersistentState('triad-quality', 'maj', (id) => TRIAD_QUALITIES.some((q) => q.id === id))
  const [inversion, setInversion] = usePersistentState<0 | 1 | 2>('triad-inversion', 0, (i) => [0, 1, 2].includes(i))
  const quality = TRIAD_QUALITIES.find((q) => q.id === qualityId)!

  const voicings = useMemo(() => {
    const names = stringNames(instrument, naming)
    return getStringSets(instrument.numStrings).flatMap((set) => {
      const v = findTriadVoicing(instrument, root, quality, set, inversion)
      return v ? [{ ...v, id: set.join('-'), name: set.map((i) => names[i]).join(' ') }] : []
    })
  }, [instrument, naming, root, quality, inversion])

  return (
    <>
      <PageHeader title={chordLabel(root, qualityId, naming)} subtitle={`Triade ${quality.label.toLowerCase()} : ${spaced(triadToneNames(root, quality, naming))}`} />
      <ChordKindSwitch value="/triades" />
      <ChordStage
        key={`${instrument.id}-${root}-${qualityId}-${inversion}`}
        root={root}
        formula={quality}
        voicings={voicings}
      >
        <Segmented label="Renversement" options={INVERSIONS} value={inversion} onChange={setInversion} />
        <Segmented label="Type de triade" options={QUALITY_OPTIONS} value={qualityId} onChange={setQualityId} />
        <RootPicker root={root} names={chordRootNames(qualityId, naming)} onChange={setRoot} />
      </ChordStage>
    </>
  )
}
