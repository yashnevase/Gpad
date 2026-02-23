import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import EditorPage from './pages/EditorPage';
import SharedPage from './pages/SharedPage';
import { useStore } from './store/useStore';

function App() {
  const { theme } = useStore();

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    
    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-background text-foreground">
      <Routes>
        <Route path="/" element={<EditorPage />} />
        <Route path="/share/:id" element={<SharedPage />} />
      </Routes>
    </div>
  );
}

export default App;
