import { useState, useMemo } from 'react';
import { Plus } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import GroupCard from './components/GroupCard';
import GroupFormModal from './components/GroupFormModal';
import ProcessCard from '../../components/ProcessCard';
import type { Group } from '../../types';
import './style.css';

export default function GroupView() {
  const { groups, processes, addGroup, updateGroup, deleteGroup } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);

  // 分组进程
  const groupedProcesses = useMemo(() => {
    const map = new Map<number, typeof processes>();
    groups.forEach((g) => map.set(g.id, []));
    processes.forEach((p) => {
      if (p.groupId !== null && map.has(p.groupId)) {
        map.get(p.groupId)!.push(p);
      }
    });
    return map;
  }, [groups, processes]);

  const ungrouped = processes.filter((p) => p.groupId === null);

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

  return (
    <div>
      <div className="group-view-header">
        <h1 className="group-view-title">分组管理</h1>
        <button
          className="btn btn-primary"
          onClick={() => { setEditingGroup(null); setShowForm(true); }}
        >
          <Plus size={16} />
          新建分组
        </button>
      </div>

      {groups
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((group, i) => (
          <GroupCard
            key={group.id}
            group={group}
            processes={groupedProcesses.get(group.id) ?? []}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}

      {ungrouped.length > 0 && (
        <div style={{ marginTop: 'var(--space-6)' }}>
          <h3 style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', marginBottom: 'var(--space-3)' }}>
            未分组进程 ({ungrouped.length})
          </h3>
          {ungrouped.map((proc) => (
            <ProcessCard key={proc.id} process={proc} />
          ))}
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
