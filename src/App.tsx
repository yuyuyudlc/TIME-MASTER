import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import GroupView from './pages/GroupView';
import ProcessDetail from './pages/ProcessDetail';
import Settings from './pages/Settings';
import FloatingWidget from './pages/FloatingWidget';
import './styles/globals.css';

export default function App() {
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
