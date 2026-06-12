import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import GroupView from './pages/GroupView';
import ProcessDetail from './pages/ProcessDetail';
import Settings from './pages/Settings';
import FloatingWidget from './pages/FloatingWidget';
import { useAppStore } from './stores/useAppStore';
import { applyTheme } from './utils/theme';
import { applyAnimeGlassTheme, loadAnimeGlassTheme } from './utils/animeTheme';
import './styles/globals.css';

export default function App() {
  const settings = useAppStore(s => s.settings);
  const fetchSettings = useAppStore(s => s.fetchSettings);

  useEffect(() => {
    if (!settings) {
      fetchSettings();
    }
  }, [fetchSettings, settings]);

  useEffect(() => {
    applyAnimeGlassTheme(loadAnimeGlassTheme());
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const syncTheme = () => applyTheme(settings?.themeMode ?? 'system');

    syncTheme();
    mediaQuery.addEventListener('change', syncTheme);

    return () => mediaQuery.removeEventListener('change', syncTheme);
  }, [settings?.themeMode]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/groups" element={<GroupView />} />
          <Route path="/process/:processName" element={<ProcessDetail />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        {/* 悬浮窗独立路由 */}
        <Route path="/floating" element={<FloatingWidget />} />
      </Routes>
    </BrowserRouter>
  );
}
