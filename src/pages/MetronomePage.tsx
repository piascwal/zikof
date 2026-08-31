import { useState } from 'react'
import { PageHeader } from '../components/layout/PageHeader'
import { MetronomeTab } from '../components/metronome/MetronomeTab'
import { RhythmTab } from '../components/metronome/RhythmTab'
import { TunerTab } from '../components/tuner/TunerTab'

const TABS = [
  { id: 'metronome', label: 'Métronome' },
  { id: 'rhythms', label: 'Rythmiques' },
  { id: 'tuner', label: 'Accordeur' },
] as const

type TabId = (typeof TABS)[number]['id']

export default function MetronomePage() {
  const [tab, setTab] = useState<TabId>('metronome')

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title={TABS.find((t) => t.id === tab)!.label}
        actions={
          <div className="flex gap-0.5 rounded-md bg-surface-2 p-0.5">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={[
                  'rounded px-2.5 py-1 text-[11.5px] font-medium transition-colors',
                  tab === t.id ? 'bg-surface-3 text-accent-strong' : 'text-text-faint',
                ].join(' ')}
              >
                {t.label}
              </button>
            ))}
          </div>
        }
      />

      {tab === 'metronome' && <MetronomeTab />}
      {tab === 'rhythms' && <RhythmTab />}
      {tab === 'tuner' && <TunerTab />}
    </div>
  )
}
