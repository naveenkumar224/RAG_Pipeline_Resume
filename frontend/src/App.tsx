import { useState } from 'react';
import ResumeIngestionPage from './features/ingestion/pages/ResumeIngestionPage';
import ResumeSearchPage from './features/search/pages/ResumeSearchPage';
import ChatPage from './pages/ChatPage';
import Sidebar from './components/Sidebar';
import { IngestionProvider } from './features/ingestion/stores/ingestionStore';

const VIEWS = [
  { id: 'ingestion', label: 'Resume Ingestion' },
  { id: 'search', label: 'Resume Search' },
  { id: 'chat', label: 'RecruitBot Chat' },
] as const;

type ViewId = (typeof VIEWS)[number]['id'];

function App() {
  const [view, setView] = useState<ViewId>('ingestion');
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <IngestionProvider>
      <div className={`app-shell layout-with-sidebar${isCollapsed ? ' collapsed' : ''}`}>
        <Sidebar
          view={view}
          onChange={(v) => setView(v as ViewId)}
          collapsed={isCollapsed}
          onToggleCollapse={() => setIsCollapsed((s) => !s)}
        />

        <main className="app-main">
          {view === 'ingestion' ? <ResumeIngestionPage /> : view === 'search' ? <ResumeSearchPage /> : <ChatPage />}
        </main>
      </div>
    </IngestionProvider>
  );
}

export default App;
