import { useState, useEffect, useMemo } from 'react';
import { Search } from 'lucide-react';
import Modal from '../../../../components/Modal';
import ToggleSwitch from '../../../../components/ToggleSwitch';
import Select from '../../../../components/Select';
import type { SelectOption } from '../../../../components/Select';
import { useAppStore } from '../../../../stores/useAppStore';
import { getRunningProcesses } from '../../../../utils/api';
import type { RunningProcess } from '../../../../types';
import './style.css';

interface AddProcessModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AddProcessModal({ open, onClose }: AddProcessModalProps) {
  const groups = useAppStore((s) => s.groups);
  const addProcess = useAppStore((s) => s.addProcess);
  const processes = useAppStore((s) => s.processes);

  const [runningProcesses, setRunningProcesses] = useState<RunningProcess[]>([]);
  const [search, setSearch] = useState('');
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [groupId, setGroupId] = useState<string>(String(groups[0]?.id ?? ''));
  const [enableRunning, setEnableRunning] = useState(false);
  const [loading, setLoading] = useState(false);

  // 加载运行中的进程
  useEffect(() => {
    if (open) {
      setLoading(true);
      getRunningProcesses().then((list) => {
        setRunningProcesses(list);
        setLoading(false);
      });
      // 仅在弹窗打开时重置表单
      setSelectedName(null);
      setDisplayName('');
      setGroupId(String(useAppStore.getState().groups[0]?.id ?? ''));
      setEnableRunning(false);
      setSearch('');
    }
  }, [open]);

  const filteredProcesses = useMemo(() => {
    const q = search.toLowerCase();
    const trackedNames = new Set(processes.map((p) => p.processName));
    
    return runningProcesses
      .filter((p) => !q || p.name.toLowerCase().includes(q))
      .map((p) => ({
        ...p,
        alreadyTracked: p.alreadyTracked || trackedNames.has(p.name),
      }));
  }, [runningProcesses, search, processes]);

  const handleSelect = (name: string, tracked: boolean) => {
    if (tracked) return;
    setSelectedName(name);
    setDisplayName('');
  };

  const groupOptions: SelectOption<string>[] = useMemo(() => [
    { value: '', label: '未分组' },
    ...groups.map((g) => ({
      value: String(g.id),
      label: `${g.icon} ${g.name}`,
    })),
  ], [groups]);

  const handleAdd = async () => {
    if (!selectedName) return;

    await addProcess(
      selectedName,
      displayName || null,
      groupId ? Number(groupId) : null,
      enableRunning
    );

    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="添加追踪进程"
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>取消</button>
          <button
            className="btn btn-primary"
            onClick={handleAdd}
            disabled={!selectedName}
          >
            确认添加
          </button>
        </>
      }
    >
      {/* 搜索栏 */}
      <div className="add-process-search">
        <span className="add-process-search-icon"><Search size={14} /></span>
        <input
          type="text"
          placeholder="搜索进程..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* 进程列表 */}
      <div className="add-process-list">
        {loading ? (
          <div className="add-process-item" style={{ justifyContent: 'center', color: 'var(--text-muted)' }}>
            加载中...
          </div>
        ) : (
          filteredProcesses.map((proc) => (
            <div
              key={proc.pid}
              className={`add-process-item ${
                selectedName === proc.name ? 'selected' : ''
              } ${proc.alreadyTracked ? 'tracked' : ''}`}
              onClick={() => handleSelect(proc.name, proc.alreadyTracked)}
            >
              <div className="add-process-item-radio" />
              <span className="add-process-item-name">{proc.name}</span>
              {proc.alreadyTracked && (
                <span className="add-process-item-tracked">已追踪</span>
              )}
              <span className="add-process-item-mem">{proc.memoryMb} MB</span>
            </div>
          ))
        )}
      </div>

      {/* 选中后的配置 */}
      {selectedName && (
        <div className="add-process-config">
          <div className="add-process-config-row">
            <span className="add-process-config-label">自定义名称</span>
            <input
              className="input"
              type="text"
              placeholder={selectedName}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>
          <div className="add-process-config-row">
            <span className="add-process-config-label">所属分组</span>
            <Select<string>
              options={groupOptions}
              value={groupId}
              onChange={setGroupId}
              variant="default"
            />
          </div>
          <div className="add-process-running-toggle">
            <ToggleSwitch checked={enableRunning} onChange={setEnableRunning} />
            <span className="add-process-running-label">启用运行时长记录</span>
          </div>
        </div>
      )}
    </Modal>
  );
}
