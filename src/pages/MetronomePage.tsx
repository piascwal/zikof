import { useState } from 'react'
import { PageHeader } from '../components/layout/PageHeader'
import { MetronomeTab } from '../components/metronome/MetronomeTab'
import { RhythmTab } from '../components/metronome/RhythmTab'

export default function MetronomePage() {
  const [tab, setTab] = useState<'metronome' | 'rhythms'>('metronome')

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title="Métronome"
        actions={
          <div className="flex gap-0.5 rounded-md bg-surface-2 p-0.5">
            <button
              onClick={() => setTab('metronome')}
              className={[
                'rounded px-2.5 py-1 text-[11.5px] font-medium transition-colors',
                tab === 'metronome' ? 'bg-surface-3 text-accent-strong' : 'text-text-faint',
              ].join(' ')}
            >
              Métronome
            </button>
            <button
              onClick={() => setTab('rhythms')}
              className={[
                'rounded px-2.5 py-1 text-[11.5px] font-medium transition-colors',
                tab === 'rhythms' ? 'bg-surface-3 text-accent-strong' : 'text-text-faint',
              ].join(' ')}
            >
              Rythmiques
            </button>
          </div>
        }
      />

      {tab === 'metronome' ? <MetronomeTab /> : <RhythmTab />}
    </div>
  )
}
