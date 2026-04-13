import type { Group } from '../../types';
import './style.css';

interface GroupBadgeProps {
  group: Group | null;
}

export default function GroupBadge({ group }: GroupBadgeProps) {
  if (!group) {
    return (
      <span
        className="group-badge"
        style={{
          background: 'rgba(255,255,255,0.05)',
          color: 'var(--text-muted)',
        }}
      >
        未分组
      </span>
    );
  }

  return (
    <span
      className="group-badge"
      style={{
        background: `${group.color}18`,
        color: group.color,
        borderColor: `${group.color}30`,
      }}
    >
      <span className="group-badge-icon">{group.icon}</span>
      {group.name}
    </span>
  );
}
