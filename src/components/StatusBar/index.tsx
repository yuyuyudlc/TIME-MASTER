import { Play, Pause } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { formatTimeFull } from '../../utils/time';
import './style.css';

export default function StatusBar() {
  const { trackingStatus, toggleTracking, processes } = useAppStore();
  const { isRunning, currentFocus, sessionDuration } = trackingStatus;

  const focusProcess = processes.find((p) => p.processName === currentFocus);
  const focusDisplayName = focusProcess?.displayName || currentFocus;

  return (
    <footer className="statusbar" data-tauri-drag-region>
      <div className="statusbar-tracking" data-tauri-drag-region>
        <div className={`statusbar-dot ${isRunning ? 'active' : ''}`} data-tauri-drag-region />
        <span className="statusbar-label" data-tauri-drag-region>
          {isRunning ? 'Tracking' : 'Paused'}
        </span>
      </div>

      <div className="statusbar-divider" data-tauri-drag-region />

      {currentFocus && (
        <>
          <div className="statusbar-focus" data-tauri-drag-region>
            <span data-tauri-drag-region>Focus:</span>
            <span className="statusbar-focus-name" data-tauri-drag-region>
              {focusDisplayName}
            </span>
          </div>
          <div className="statusbar-divider" data-tauri-drag-region />
        </>
      )}

      <span className="statusbar-timer" data-tauri-drag-region>
        {formatTimeFull(sessionDuration)}
      </span>

      <div className="statusbar-actions">
        <button
          className={`statusbar-btn ${isRunning ? 'playing' : ''}`}
          onClick={toggleTracking}
          title={isRunning ? 'Pause tracking' : 'Start tracking'}
        >
          {isRunning ? <Pause size={14} /> : <Play size={14} />}
        </button>
      </div>
    </footer>
  );
}
