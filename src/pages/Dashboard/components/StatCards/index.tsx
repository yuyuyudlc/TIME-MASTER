import { Clock, Target, Activity, TrendingUp, TrendingDown } from 'lucide-react';
import { useAppStore } from '../../../../stores/useAppStore';
import { getTodayStr, formatTime } from '../../../../utils/time';
import TimeDisplay from '../../../../components/TimeDisplay';
import './style.css';

export default function StatCards() {
  const processes = useAppStore((s) => s.processes);
  const dailyRecords = useAppStore((s) => s.dailyRecords);

  const today = getTodayStr();
  const yesterday = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
  })();

  // 今日总时长
  const todayTotal = dailyRecords
    .filter((r) => r.date === today)
    .reduce((sum, r) => sum + r.focusSeconds, 0);

  const yesterdayTotal = dailyRecords
    .filter((r) => r.date === yesterday)
    .reduce((sum, r) => sum + r.focusSeconds, 0);

  const diff = todayTotal - yesterdayTotal;

  // 今日最多使用的进程
  const todayByProcess = new Map<string, number>();
  dailyRecords
    .filter((r) => r.date === today)
    .forEach((r) => {
      todayByProcess.set(
        r.processName,
        (todayByProcess.get(r.processName) ?? 0) + r.focusSeconds
      );
    });

  let topProcess = { name: '—', seconds: 0 };
  todayByProcess.forEach((seconds, name) => {
    if (seconds > topProcess.seconds) {
      const proc = processes.find((p) => p.processName === name);
      topProcess = { name: proc?.displayName || name, seconds };
    }
  });

  return (
    <div className="stat-cards">
      {/* 今日总时长 */}
      <div className="stat-card">
        <div className="stat-card-label">
          <span className="stat-card-icon"><Clock size={14} /></span>
          今日焦点时长
        </div>
        <div className="stat-card-value">
          <TimeDisplay seconds={todayTotal} />
        </div>
        <div className="stat-card-sub">
          {diff !== 0 && (
            <>
              <span className={diff > 0 ? 'stat-card-diff-up' : 'stat-card-diff-down'}>
                {diff > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              </span>
              <span className={diff > 0 ? 'stat-card-diff-up' : 'stat-card-diff-down'}>
                {diff > 0 ? '+' : ''}{formatTime(Math.abs(diff))}
              </span>
              <span>vs 昨日</span>
            </>
          )}
        </div>
      </div>

      {/* 最多使用 */}
      <div className="stat-card">
        <div className="stat-card-label">
          <span className="stat-card-icon"><Target size={14} /></span>
          今日最多使用
        </div>
        <div className="stat-card-value">
          <span className="stat-card-sub-name" title={topProcess.name}>
            {topProcess.name}
          </span>
        </div>
        <div className="stat-card-sub">
          <TimeDisplay seconds={topProcess.seconds} />
        </div>
      </div>

      {/* 追踪进程数 */}
      <div className="stat-card">
        <div className="stat-card-label">
          <span className="stat-card-icon"><Activity size={14} /></span>
          追踪进程数
        </div>
        <div className="stat-card-value">{processes.length}</div>
        <div className="stat-card-sub">
          {todayByProcess.size} 个今日活跃
        </div>
      </div>
    </div>
  );
}
