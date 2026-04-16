import { useEffect, useCallback, useRef } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { WebviewWindow } from '@tauri-apps/api/webviewWindow';
import StatusBar from '../../components/StatusBar';
import { useAppStore } from '../../stores/useAppStore';
import './style.css';

export default function FloatingWidget() {
  const { fetchTrackingStatus, fetchProcesses, fetchDailyRecords } = useAppStore();
  // 记录上一次拖拽结束（鼠标松开）的时间
  const lastDragEnd = useRef(0);

  // 恢复主窗口
  const restoreMainWindow = useCallback(async () => {
    const mainWindow = await WebviewWindow.getByLabel('main');
    const floatingWindow = await WebviewWindow.getByLabel('floating');
    if (mainWindow) {
      await mainWindow.show();
      await mainWindow.setFocus();
    }
    if (floatingWindow) {
      await floatingWindow.hide();
    }
  }, []);

  /**
   * 无延迟拖拽 + 双击检测：
   * - startDragging() 会在鼠标松开时 resolve
   * - 如果第二次 mousedown 距离上一次拖拽结束 < 300ms，判定为双击
   * - 否则立即开始新的拖拽（零延迟）
   */
  const handleMouseDown = useCallback(async (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('.statusbar-btn')) return;

    const now = Date.now();
    if (now - lastDragEnd.current < 300) {
      // 双击：第二次点击距离上次松手很近
      lastDragEnd.current = 0;
      restoreMainWindow();
      return;
    }

    try {
      await getCurrentWindow().startDragging();
    } catch {
      // 拖拽被取消，忽略
    }
    // 拖拽结束（鼠标松开），记录时间
    lastDragEnd.current = Date.now();
  }, [restoreMainWindow]);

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
    <div
      className="floating-widget"
      onMouseDown={handleMouseDown}
    >
      <div className="floating-widget-inner">
        <StatusBar disableDragRegion />
      </div>
    </div>
  );
}

