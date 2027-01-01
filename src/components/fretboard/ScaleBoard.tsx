import { useAppSettings } from '../../context/AppSettings'
import { getAudioContext, pluckNote } from '../../lib/audio/engine'
import { stringNames, type ScaleBox } from '../../lib/labels'
import { fretMidi } from '../../lib/music/notes'
import { Fretboard } from './Fretboard'

/** Une position de gamme, en degrés ; toucher une note la joue. */
export function ScaleBoard({ box, activeKey }: { box: ScaleBox; activeKey?: string }) {
  const { instrument, naming } = useAppSettings()
  return (
    <div className="-mx-4 bg-surface py-3 sm:mx-0 sm:rounded-md">
      <Fretboard
        startFret={box.startFret}
        endFret={box.endFret}
        notes={box.notes}
        stringLabels={stringNames(instrument, naming)}
        activeNoteKey={activeKey}
        onNoteClick={(n) => pluckNote(fretMidi(instrument.tuning, n.stringIndex, n.fret), getAudioContext().currentTime, 2, 0.75, n.stringIndex)}
      />
    </div>
  )
}
