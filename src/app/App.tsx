import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MissionProvider } from './MissionContext';
import { PageShell } from '../components/layout/PageShell';
import { EntryPage } from '../features/entry/EntryPage';
import { MissionWorkspacePage } from '../features/mission/MissionWorkspacePage';
import { MissionReportPage } from '../features/mission-report/MissionReportPage';
import { AiWorkflowPage } from '../features/ai-workflow/AiWorkflowPage';
import { StackPage } from '../features/stack/StackPage';
import { CasesPage } from '../features/cases/CasesPage';

export function App() {
  return (
    <MissionProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <PageShell>
          <Routes>
            <Route path="/" element={<EntryPage />} />
            <Route path="/mission/:id" element={<MissionWorkspacePage />} />
            <Route path="/mission/:id/report" element={<MissionReportPage />} />
            <Route path="/workflow" element={<AiWorkflowPage />} />
            <Route path="/stack" element={<StackPage />} />
            <Route path="/cases" element={<CasesPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PageShell>
      </BrowserRouter>
    </MissionProvider>
  );
}
