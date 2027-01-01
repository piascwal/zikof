import { useAppSettings } from '../../context/AppSettings'
import { getAudioContext, pluckNote } from '../../lib/audio/engine'
import { voicingMidis } from '../../lib/labels'
import { StringLine } from '../fretboard/StringLine'
import { stringGauge } from '../fretboard/stringGauge'
import { useStrumGesture, useVibration } from '../fretboard/useStrumGesture'

const W = 400
const H = 150

/** Ouverture de l'appli : le nom sur la toile d'un ampli, et de vraies cordes à gratter devant. */
export function OpenStrings() {
  const { instrument } = useAppSettings()
  const count = instrument.numStrings
  const gap = count > 4 ? 56 : 80
  const xs = Array.from({ length: count }, (_, i) => W / 2 + (i - (count - 1) / 2) * gap)
  const midis = voicingMidis(instrument.tuning, instrument.demoChordFrets)
  const [hits, hit] = useVibration(count)
  const gesture = useStrumGesture(xs, (i) => {
    const m = midis[i]
    if (m === null) return
    hit(i)
    pluckNote(m, getAudioContext().currentTime, 2.6, 0.75, i)
  })

  return (
    <div className="grille relative overflow-hidden border-y-4 border-[#0a0706] sm:rounded-lg sm:border-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full cursor-pointer select-none" role="img" aria-label="Zikof. Glisse le doigt sur les cordes pour les faire sonner." {...gesture}>
        <rect width={W} height={H} fill="transparent" />
        <text
          x={W / 2}
          y={118}
          textAnchor="middle"
          textLength={250}
          lengthAdjust="spacingAndGlyphs"
          fontSize="112"
          fontWeight={900}
          fill="var(--color-accent)"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          ZIKOF
        </text>
        {xs.map((x, i) => {
          const g = stringGauge(i, count)
          return <StringLine key={`${instrument.id}-${i}`} x={x} y1={-4} y2={H + 4} width={g.width * 0.9} wound={g.wound} hits={hits[i]} />
        })}
      </svg>
    </div>
  )
}
