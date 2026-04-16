import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import GroupCard from './components/GroupCard';
import GroupFormModal from './components/GroupFormModal';
import ProcessGroupItem from './components/ProcessGroupItem';
import type { Group } from '../../types';
import './style.css';

export default function GroupView() {
  const { groups, processes, addGroup, updateGroup, deleteGroup, updateProcess } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);

  const groupedProcesses = useMemo(() => {
    const map = new Map<number, typeof processes>();
    groups.forEach((group) => map.set(group.id, []));
    processes.forEach((process) => {
      if (process.groupId !== null && map.has(process.groupId)) {
        map.get(process.groupId)!.push(process);
      }
    });
    return map;
  }, [groups, processes]);

  const ungrouped = useMemo(
    () => processes.filter((process) => process.groupId === null),
    [processes],
  );

  const handleSave = async (data: { name: string; color: string; icon: string }) => {
    if (editingGroup) {
      await updateGroup(editingGroup.id, data.name, data.color, data.icon);
    } else {
      await addGroup(data.name, data.color, data.icon);
    }
    setShowForm(false);
  };

  const handleEdit = (group: Group) => {
    setEditingGroup(group);
    setShowForm(true);
  };

  const handleDelete = (group: Group) => {
    if (confirm(`确定删除分组「${group.name}」？组内进程将变为未分组。`)) {
      deleteGroup(group.id);
    }
  };

  const handleMoveProcess = async (processName: string, groupId: number | null) => {
    await updateProcess(processName, { groupId });
  };

  return (
    <div>
      <div className="group-view-header">
        <h1 className="group-view-title">分组管理</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditingGroup(null);
            setShowForm(true);
          }}
        >
          <Plus size={16} />
          新建分组
        </button>
      </div>

      {groups
        .slice()
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((group) => (
          <GroupCard
            key={group.id}
            group={group}
            groups={groups}
            processes={groupedProcesses.get(group.id) ?? []}
            onMoveProcess={handleMoveProcess}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}

      {ungrouped.length > 0 && (
        <div style={{ marginTop: 'var(--space-6)' }}>
          <h3 style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', marginBottom: 'var(--space-3)' }}>
            未分组进程 ({ungrouped.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {ungrouped.map((process, i) => (
              <ProcessGroupItem
                key={process.id}
                process={process}
                groups={groups}
                onMove={handleMoveProcess}
                animationDelay={i * 50}
              />
            ))}
          </div>
        </div>
      )}

      <GroupFormModal
        open={showForm}
        onClose={() => setShowForm(false)}
        onSave={handleSave}
        editGroup={editingGroup}
      />
    </div>
  );
}
