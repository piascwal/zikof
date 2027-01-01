import { useMemo } from 'react'
import { ChordKindSwitch } from '../components/fretboard/ChordKindSwitch'
import { ChordStage } from '../components/fretboard/ChordStage'
import { PageHeader } from '../components/layout/PageHeader'
import { ChipRow } from '../components/ui/Controls'
import { RootPicker } from '../components/ui/RootPicker'
import { useAppSettings } from '../context/AppSettings'
import { isRoot, usePersistentState } from '../hooks/usePersistentState'
import { chordRootNames, spaced } from '../lib/labels'
import { CHORD_QUALITIES, chordLabel, chordToneNames, getVoicings } from '../lib/music/chords'

const OPTIONS = CHORD_QUALITIES.map((q) => ({ id: q.id, label: q.symbol === '' ? 'Majeur' : q.symbol === 'm' ? 'Mineur' : q.id === '5' ? 'Power (5)' : q.symbol }))

export default function ChordsPage() {
  const { instrument, naming } = useAppSettings()
  const [root, setRoot] = usePersistentState<number>('chord-root', 0, isRoot)
  const [qualityId, setQualityId] = usePersistentState('chord-quality', 'maj', (id) => CHORD_QUALITIES.some((q) => q.id === id))
  const quality = CHORD_QUALITIES.find((q) => q.id === qualityId)!

  const voicings = useMemo(
    () => getVoicings(instrument, root, qualityId).map((v) => ({ ...v, name: v.shapeName.replace('Position générée', 'Variante') })),
    [instrument, root, qualityId],
  )

  return (
    <>
      <PageHeader title={chordLabel(root, qualityId, naming)} subtitle={`${quality.label} : ${spaced(chordToneNames(root, qualityId, naming))}`} />
      <ChordKindSwitch value="/accords" />
      <ChordStage
        key={`${instrument.id}-${root}-${qualityId}`}
        root={root}
        formula={quality}
        voicings={voicings}
      >
        <ChipRow label="Type d'accord" options={OPTIONS} value={qualityId} onChange={setQualityId} />
        <RootPicker root={root} names={chordRootNames(qualityId, naming)} onChange={setRoot} />
      </ChordStage>
    </>
  )
}
