import { Play, Pause } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { formatTimeFull } from '../../utils/time';
import './style.css';

interface StatusBarProps {
  disableDragRegion?: boolean;
}

export default function StatusBar({ disableDragRegion = false }: StatusBarProps) {
  const { trackingStatus, toggleTracking, processes } = useAppStore();
  const { isRunning, currentFocus, sessionDuration } = trackingStatus;

  const focusProcess = processes.find((p) => p.processName === currentFocus);
  const focusDisplayName = focusProcess?.displayName || currentFocus;

  // 当 disableDragRegion 为 true 时，不添加 data-tauri-drag-region
  const dragProps = disableDragRegion ? {} : { 'data-tauri-drag-region': true };

  return (
    <footer className="statusbar" {...dragProps}>
      <div className="statusbar-tracking" {...dragProps}>
        <div className={`statusbar-dot ${isRunning ? 'active' : ''}`} {...dragProps} />
        <span className="statusbar-label" {...dragProps}>
          {isRunning ? 'Tracking' : 'Paused'}
        </span>
      </div>

      <div className="statusbar-divider" {...dragProps} />

      {currentFocus && (
        <>
          <div className="statusbar-focus" {...dragProps}>
            <span {...dragProps}>Focus:</span>
            <span className="statusbar-focus-name" {...dragProps}>
              {focusDisplayName}
            </span>
          </div>
          <div className="statusbar-divider" {...dragProps} />
        </>
      )}

      <span className="statusbar-timer" {...dragProps}>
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

