import { useEffect } from 'react';
import StatusBar from '../../components/StatusBar';
import { useAppStore } from '../../stores/useAppStore';
import './style.css';

export default function FloatingWidget() {
  const { fetchTrackingStatus, fetchProcesses, fetchDailyRecords } = useAppStore();

  useEffect(() => {
    document.body.style.background = 'transparent';
    document.documentElement.style.background = 'transparent';

    const statusInterval = setInterval(() => {
      fetchTrackingStatus();
      fetchProcesses();
      fetchDailyRecords();
    }, 1000);

    return () => clearInterval(statusInterval);
  }, []);

  return (
    <div className="floating-widget" data-tauri-drag-region>
      <div className="floating-widget-inner" data-tauri-drag-region>
        <StatusBar />
      </div>
    </div>
  );
}
