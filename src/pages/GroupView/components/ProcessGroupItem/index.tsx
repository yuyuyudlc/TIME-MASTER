import { useMemo, useState } from 'react';
import type { Group, ProcessRecord } from '../../../../types';
import Select from '../../../../components/Select';
import type { SelectOption } from '../../../../components/Select';
import ProcessCard from '../../../../components/ProcessCard';
import './style.css';

interface ProcessGroupItemProps {
  process: ProcessRecord;
  groups: Group[];
  onMove: (processName: string, groupId: number | null) => Promise<void>;
  animationDelay?: number;
}

export default function ProcessGroupItem({
  process,
  groups,
  onMove,
  animationDelay = 0,
}: ProcessGroupItemProps) {
  const [targetGroupId, setTargetGroupId] = useState<string>(String(process.groupId ?? ''));
  const [saving, setSaving] = useState(false);

  const groupOptions: SelectOption<string>[] = useMemo(() => [
    { value: '', label: '未分组' },
    ...groups.map((group) => ({
      value: String(group.id),
      label: `${group.icon} ${group.name}`,
    })),
  ], [groups]);

  const currentValue = String(process.groupId ?? '');
  const hasChanged = targetGroupId !== currentValue;

  const handleMove = async () => {
    if (!hasChanged || saving) {
      return;
    }

    setSaving(true);
    try {
      await onMove(process.processName, targetGroupId ? Number(targetGroupId) : null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="process-group-item">
      <ProcessCard process={process} animationDelay={animationDelay} />
      <div className="process-group-item-actions">
        <span className="process-group-item-label">所属分组</span>
        <div className="process-group-item-controls">
          <Select<string>
            options={groupOptions}
            value={targetGroupId}
            onChange={setTargetGroupId}
            variant="default"
          />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleMove}
            disabled={!hasChanged || saving}
          >
            {saving ? '移动中...' : '移动'}
          </button>
        </div>
      </div>
    </div>
  );
}
