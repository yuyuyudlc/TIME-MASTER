import { Minus, Square, X } from 'lucide-react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import './style.css';

export default function WindowChrome() {
  const appWindow = getCurrentWindow();

  const startDragging = async (event: React.MouseEvent) => {
    if (event.detail > 1) {
      await appWindow.toggleMaximize();
      return;
    }

    await appWindow.startDragging();
  };

  return (
    <header className="window-chrome">
      <div className="window-chrome-drag" onMouseDown={startDragging}>
        <span className="window-chrome-icon" aria-hidden="true" />
        <span className="window-chrome-title">TIME MASTER</span>
      </div>
      <div className="window-chrome-actions">
        <button
          type="button"
          className="window-chrome-btn"
          aria-label="Minimize"
          onClick={() => appWindow.minimize()}
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          className="window-chrome-btn"
          aria-label="Maximize"
          onClick={() => appWindow.toggleMaximize()}
        >
          <Square size={12} />
        </button>
        <button
          type="button"
          className="window-chrome-btn close"
          aria-label="Close"
          onClick={() => appWindow.close()}
        >
          <X size={14} />
        </button>
      </div>
    </header>
  );
}
