import { useState } from 'react';
import { ChevronRight, Pencil, Trash2 } from 'lucide-react';
import type { Group, ProcessRecord } from '../../../../types';
import ProcessGroupItem from '../ProcessGroupItem';
import TimeDisplay from '../../../../components/TimeDisplay';
import './style.css';

interface GroupCardProps {
  group: Group;
  groups: Group[];
  processes: ProcessRecord[];
  onMoveProcess: (processName: string, groupId: number | null) => Promise<void>;
  onEdit: (group: Group) => void;
  onDelete: (group: Group) => void;
}

export default function GroupCard({
  group,
  groups,
  processes,
  onMoveProcess,
  onEdit,
  onDelete,
}: GroupCardProps) {
  const [expanded, setExpanded] = useState(true);

  const totalSeconds = processes.reduce((sum, p) => sum + p.focusSeconds, 0);

  return (
    <div className="group-card">
      <div className="group-card-header" onClick={() => setExpanded(!expanded)}>
        <span className={`group-card-expand ${expanded ? 'expanded' : ''}`}>
          <ChevronRight size={16} />
        </span>
        <span className="group-card-icon">{group.icon}</span>
        <span className="group-card-name" style={{ color: group.color }}>
          {group.name}
        </span>
        <div className="group-card-meta">
          <span>{processes.length} 个进程</span>
          <span className="group-card-total">
            总计 <TimeDisplay seconds={totalSeconds} />
          </span>
        </div>
      </div>

      {expanded && (
        <>
          <div className="group-card-body">
            {processes.map((proc, i) => (
              <ProcessGroupItem
                key={proc.id}
                process={proc}
                groups={groups}
                onMove={onMoveProcess}
                animationDelay={i * 50}
              />
            ))}
          </div>
          <div className="group-card-actions">
            <button className="btn btn-ghost btn-icon" onClick={() => onEdit(group)} title="编辑">
              <Pencil size={14} />
            </button>
            <button className="btn btn-ghost btn-icon" onClick={() => onDelete(group)} title="删除">
              <Trash2 size={14} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
