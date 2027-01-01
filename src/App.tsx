import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import HomePage from './pages/HomePage'
import ChordsPage from './pages/ChordsPage'
import ScalesPage from './pages/ScalesPage'
import TriadsPage from './pages/TriadsPage'
import TabEditorPage from './pages/TabEditorPage'
import TheoryPage from './pages/TheoryPage'
import MetronomePage from './pages/MetronomePage'
import RhythmsPage from './pages/RhythmsPage'
import JamPage from './pages/JamPage'
import LessonPage from './pages/LessonPage'
import TunerPage from './pages/TunerPage'

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/accords" element={<ChordsPage />} />
        <Route path="/gammes" element={<ScalesPage />} />
        <Route path="/triades" element={<TriadsPage />} />
        <Route path="/tablature" element={<TabEditorPage />} />
        <Route path="/theorie" element={<TheoryPage />} />
        <Route path="/metronome" element={<MetronomePage />} />
        <Route path="/rythmiques" element={<RhythmsPage />} />
        <Route path="/jam" element={<JamPage />} />
        <Route path="/accordeur" element={<TunerPage />} />
        <Route path="/lecon/:id" element={<LessonPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  )
}
