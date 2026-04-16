import { useNavigate } from 'react-router-dom';
import type { ProcessRecord, SortBy } from '../../types';
import { useAppStore } from '../../stores/useAppStore';
import { getTodayStr } from '../../utils/time';
import TimeDisplay from '../TimeDisplay';
import GroupBadge from '../GroupBadge';
import ProgressBar from '../ProgressBar';
import './style.css';

interface ProcessCardProps {
  process: ProcessRecord;
  todayFocusSeconds?: number;
  todayRunningSeconds?: number;
  metricSeconds?: number;
  maxMetricSeconds?: number;
  sortBy?: SortBy;
  animationDelay?: number;
}

export default function ProcessCard({
  process,
  todayFocusSeconds,
  todayRunningSeconds,
  metricSeconds,
  maxMetricSeconds = 1,
  sortBy = 'focusToday',
  animationDelay = 0,
}: ProcessCardProps) {
  const navigate = useNavigate();
  const groups = useAppStore((s) => s.groups);
  const dailyRecords = useAppStore((s) => s.dailyRecords);

  const group = groups.find((g) => g.id === process.groupId) ?? null;
  const today = getTodayStr();
  const resolvedTodayFocusSeconds =
    todayFocusSeconds ??
    dailyRecords
      .filter((r) => r.processName === process.processName && r.date === today)
      .reduce((sum, r) => sum + r.focusSeconds, 0);
  const resolvedTodayRunningSeconds =
    todayRunningSeconds ??
    dailyRecords
      .filter((r) => r.processName === process.processName && r.date === today)
      .reduce((sum, r) => sum + r.runningSeconds, 0);
  const resolvedMetricSeconds = metricSeconds ?? resolvedTodayFocusSeconds;
  const percent = maxMetricSeconds > 0 ? (resolvedMetricSeconds / maxMetricSeconds) * 100 : 0;
  const displayName = process.displayName || process.processName;
  const runningHintSeconds = sortBy === 'runningToday' ? resolvedTodayRunningSeconds : process.runningSeconds;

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
        {process.enableRunningMode && resolvedTodayRunningSeconds > 0 && (
          <div className="process-card-running">
            <span className="process-card-running-label">运行: </span>
            <TimeDisplay seconds={resolvedTodayRunningSeconds} />
          </div>
        )}
      </div>

      <div className="process-card-time">
        <span className="process-card-focus-time">
          <TimeDisplay seconds={resolvedMetricSeconds} />
        </span>
        {process.enableRunningMode && runningHintSeconds > 0 && (
          <span className="process-card-running-time">
            总运行 <TimeDisplay seconds={runningHintSeconds} format="short" />
          </span>
        )}
        {sortBy === 'focusTotal' && (
          <span className="process-card-running-time">
            今日 <TimeDisplay seconds={resolvedTodayFocusSeconds} format="short" />
          </span>
        )}
      </div>
    </div>
  );
}
