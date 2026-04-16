import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { getTodayStr } from '../../utils/time';
import TimeDisplay from '../../components/TimeDisplay';
import GroupBadge from '../../components/GroupBadge';
import ToggleSwitch from '../../components/ToggleSwitch';
import Select from '../../components/Select';
import type { SelectOption } from '../../components/Select';
import DailyChart from './components/DailyChart';
import './style.css';

export default function ProcessDetail() {
  const { processName } = useParams<{ processName: string }>();
  const navigate = useNavigate();
  const { processes, groups, dailyRecords, updateProcess, deleteProcess } = useAppStore();

  const decodedName = decodeURIComponent(processName || '');
  const process = processes.find((p) => p.processName === decodedName);

  const [editDisplayName, setEditDisplayName] = useState(process?.displayName || '');
  const [editGroupId, setEditGroupId] = useState<string>(String(process?.groupId ?? ''));

  const groupOptions: SelectOption<string>[] = useMemo(() => [
    { value: '', label: '未分组' },
    ...groups.map((g) => ({
      value: String(g.id),
      label: `${g.icon} ${g.name}`,
    })),
  ], [groups]);

  if (!process) {
    return (
      <div>
        <div className="process-detail-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          返回
        </div>
        <p style={{ color: 'var(--text-muted)', marginTop: 'var(--space-8)' }}>
          未找到进程「{decodedName}」
        </p>
      </div>
    );
  }

  const group = groups.find((g) => g.id === process.groupId) ?? null;
  const today = getTodayStr();

  const todayFocus = dailyRecords
    .filter((r) => r.processName === process.processName && r.date === today)
    .reduce((sum, r) => sum + r.focusSeconds, 0);

  const allDays = new Set(
    dailyRecords
      .filter((r) => r.processName === process.processName)
      .map((r) => r.date)
  );
  const avgFocus = allDays.size > 0 ? Math.round(process.focusSeconds / allDays.size) : 0;

  const handleSaveDisplayName = () => {
    updateProcess(process.processName, { displayName: editDisplayName || null });
  };

  const handleSaveGroup = () => {
    updateProcess(process.processName, { groupId: editGroupId ? Number(editGroupId) : null });
  };

  const handleToggleRunning = (checked: boolean) => {
    updateProcess(process.processName, { enableRunning: checked });
  };

  const handleDelete = () => {
    if (confirm(`确定删除进程「${process.displayName || process.processName}」的所有记录？`)) {
      deleteProcess(process.processName);
      navigate('/');
    }
  };

  return (
    <div>
      <div className="process-detail-back" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} />
        返回
      </div>

      <div className="process-detail-header">
        <div className="process-detail-name">
          {process.displayName || process.processName}
        </div>
        <div className="process-detail-meta">
          <span>{process.processName}</span>
          <GroupBadge group={group} />
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="process-detail-stats">
        <div className="process-detail-stat">
          <div className="process-detail-stat-label">焦点总时长</div>
          <div className="process-detail-stat-value">
            <TimeDisplay seconds={process.focusSeconds} />
          </div>
        </div>
        <div className="process-detail-stat">
          <div className="process-detail-stat-label">今日焦点</div>
          <div className="process-detail-stat-value">
            <TimeDisplay seconds={todayFocus} />
          </div>
        </div>
        <div className="process-detail-stat">
          <div className="process-detail-stat-label">日均焦点</div>
          <div className="process-detail-stat-value">
            <TimeDisplay seconds={avgFocus} />
          </div>
        </div>
      </div>

      {/* 运行时长 (小字) */}
      {process.enableRunningMode && (
        <div className="process-detail-running-summary">
          运行总时长: <TimeDisplay seconds={process.runningSeconds} />
        </div>
      )}

      {/* 每日图表 */}
      <DailyChart processName={process.processName} />

      {/* 进程设置 */}
      <div className="process-detail-settings">
        <h3 className="process-detail-settings-title">进程设置</h3>

        <div className="process-detail-field">
          <span className="process-detail-field-label">显示名称</span>
          <input
            className="input"
            type="text"
            placeholder={process.processName}
            value={editDisplayName}
            onChange={(e) => setEditDisplayName(e.target.value)}
          />
          <button className="btn btn-secondary process-detail-field-save" onClick={handleSaveDisplayName}>
            保存
          </button>
        </div>

        <div className="process-detail-field">
          <span className="process-detail-field-label">所属分组</span>
          <Select<string>
            options={groupOptions}
            value={editGroupId}
            onChange={setEditGroupId}
            variant="default"
          />
          <button className="btn btn-secondary process-detail-field-save" onClick={handleSaveGroup}>
            保存
          </button>
        </div>

        <div className="process-detail-field">
          <span className="process-detail-field-label">运行时长记录</span>
          <ToggleSwitch
            checked={process.enableRunningMode}
            onChange={handleToggleRunning}
          />
        </div>
      </div>

      <div className="process-detail-meta-info">
        <span>首次记录: {process.createdAt?.split('T')[0] ?? '—'}</span>
        <span>最后活跃: {process.lastSeen?.split('T')[0] ?? '—'}</span>
      </div>

      <div className="process-detail-danger">
        <button className="btn btn-danger" onClick={handleDelete}>
          <Trash2 size={14} />
          删除此进程记录
        </button>
      </div>
    </div>
  );
}
