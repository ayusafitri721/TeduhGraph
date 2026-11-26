import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './state/AppContext';
import { AppShell } from './components/layout/AppShell';
import { Toasts } from './components/ui';
import { DashboardPage } from './pages/DashboardPage';
import { GraphEditorPage } from './pages/GraphEditorPage';
import { GraphStructurePage } from './pages/GraphStructurePage';
import { ShelterFinderPage } from './pages/ShelterFinderPage';
import { ActivityPage } from './pages/ActivityPage';
import { AboutPage } from './pages/AboutPage';

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/graph-editor" element={<GraphEditorPage />} />
            <Route path="/graph-structure" element={<GraphStructurePage />} />
            <Route path="/shelter-finder" element={<ShelterFinderPage />} />
            <Route path="/activity" element={<ActivityPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<DashboardPage />} />
          </Route>
        </Routes>
        <Toasts />
      </AppProvider>
    </BrowserRouter>
  );
}
