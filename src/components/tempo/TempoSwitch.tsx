import { useNavigate } from 'react-router-dom'
import { Segmented } from '../ui/Controls'

export function TempoSwitch({ value }: { value: '/metronome' | '/rythmiques' }) {
  const navigate = useNavigate()
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-4">
      <Segmented
        label="Type de vue"
        options={[
          { id: '/metronome', label: 'Métronome' },
          { id: '/rythmiques', label: 'Rythmiques' },
        ]}
        value={value}
        onChange={(to) => navigate(to, { replace: true })}
      />
    </div>
  )
}
