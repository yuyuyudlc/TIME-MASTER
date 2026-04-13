import { useNavigate } from 'react-router-dom';
import type { ProcessRecord, DailyRecord } from '../../types';
import { useAppStore } from '../../stores/useAppStore';
import { getTodayStr } from '../../utils/time';
import TimeDisplay from '../TimeDisplay';
import GroupBadge from '../GroupBadge';
import ProgressBar from '../ProgressBar';
import './style.css';

interface ProcessCardProps {
  process: ProcessRecord;
  /** 今日焦点秒数（外部传入避免重复计算） */
  todayFocusSeconds?: number;
  /** 今日所有进程最大焦点秒数（用于进度条百分比） */
  maxTodaySeconds?: number;
  /** 动画延迟 (ms) */
  animationDelay?: number;
}

export default function ProcessCard({
  process,
  todayFocusSeconds,
  maxTodaySeconds = 1,
  animationDelay = 0,
}: ProcessCardProps) {
  const navigate = useNavigate();
  const groups = useAppStore((s) => s.groups);
  const dailyRecords = useAppStore((s) => s.dailyRecords);

  const group = groups.find((g) => g.id === process.groupId) ?? null;

  // 获取今日焦点时长
  const today = getTodayStr();
  const todayFocus =
    todayFocusSeconds ??
    dailyRecords
      .filter((r) => r.processName === process.processName && r.date === today)
      .reduce((sum, r) => sum + r.focusSeconds, 0);

  // 今日运行时长
  const todayRunning = process.enableRunningMode
    ? dailyRecords
        .filter((r) => r.processName === process.processName && r.date === today)
        .reduce((sum, r) => sum + r.runningSeconds, 0)
    : 0;

  const percent = maxTodaySeconds > 0 ? (todayFocus / maxTodaySeconds) * 100 : 0;
  const displayName = process.displayName || process.processName;

  return (
    <div
      className="process-card"
      onClick={() => navigate(`/process/${encodeURIComponent(process.processName)}`)}
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div className="process-card-info">
        <div className="process-card-header">
          <span className="process-card-name">{displayName}</span>
          <GroupBadge group={group} />
        </div>
        <span className="process-card-process">{process.processName}</span>
        <div className="process-card-bar">
          <ProgressBar
            percent={percent}
            color={group?.color || 'var(--accent-primary)'}
          />
        </div>
        {process.enableRunningMode && todayRunning > 0 && (
          <div className="process-card-running">
            <span className="process-card-running-label">运行: </span>
            <TimeDisplay seconds={todayRunning} />
          </div>
        )}
      </div>

      <div className="process-card-time">
        <span className="process-card-focus-time">
          <TimeDisplay seconds={todayFocus} />
        </span>
        {process.enableRunningMode && process.runningSeconds > 0 && (
          <span className="process-card-running-time">
            总运行 <TimeDisplay seconds={process.runningSeconds} format="short" />
          </span>
        )}
      </div>
    </div>
  );
}
