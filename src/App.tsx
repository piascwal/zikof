import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import HomePage from './pages/HomePage'
import ChordsPage from './pages/ChordsPage'
import ScalesPage from './pages/ScalesPage'
import TabEditorPage from './pages/TabEditorPage'
import RhythmsPage from './pages/RhythmsPage'
import MetronomePage from './pages/MetronomePage'

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/accords" element={<ChordsPage />} />
        <Route path="/gammes" element={<ScalesPage />} />
        <Route path="/tablature" element={<TabEditorPage />} />
        <Route path="/rythmes" element={<RhythmsPage />} />
        <Route path="/metronome" element={<MetronomePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  )
}
