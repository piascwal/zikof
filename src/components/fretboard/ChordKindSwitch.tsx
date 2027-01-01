import { useNavigate } from 'react-router-dom'
import { Segmented } from '../ui/Controls'

/** Accords complets et triades sont deux vues du même onglet. */
export function ChordKindSwitch({ value }: { value: '/accords' | '/triades' }) {
  const navigate = useNavigate()
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-4">
      <Segmented
        label="Type de vue"
        options={[
          { id: '/accords', label: 'Accords complets' },
          { id: '/triades', label: 'Triades' },
        ]}
        value={value}
        onChange={(to) => navigate(to, { replace: true })}
      />
    </div>
  )
}
