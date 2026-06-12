import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../Sidebar';
import StatusBar from '../StatusBar';
import WindowChrome from '../WindowChrome';
import { useAppStore } from '../../stores/useAppStore';
import './style.css';

export default function Layout() {
  const { loadInitialData, fetchTrackingStatus, fetchProcesses, fetchDailyRecords } = useAppStore();

  useEffect(() => {
    loadInitialData();

    // 1秒轮询追踪引擎状态
    const statusInterval = setInterval(() => {
      fetchTrackingStatus();
    }, 1000);

    // 1秒轮询进程数据
    const dataInterval = setInterval(() => {
      fetchProcesses();
      fetchDailyRecords();
    }, 1000);

    return () => {
      clearInterval(statusInterval);
      clearInterval(dataInterval);
    };
  }, []);

  return (
    <div className="layout">
      <WindowChrome />
      <Sidebar />
      <main className="layout-main">
        <Outlet />
      </main>
      <StatusBar />
    </div>
  );
}
