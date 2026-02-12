import { Routes, Route, Navigate } from 'react-router-dom';
import { useThemeStore } from './stores';

// Layout
import MainLayout from './components/layout/MainLayout';

// Pages
import HomePage from './pages/Home';
import CreatePage from './pages/Create';
import EditorPage from './pages/Editor';
import PreviewPage from './pages/Preview';

function App() {
  const { theme } = useThemeStore();

  return (
    <div className={theme}>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="create" element={<CreatePage />} />
          <Route path="editor/:projectId" element={<EditorPage />} />
          <Route path="preview/:projectId" element={<PreviewPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
