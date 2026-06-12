import type { Group } from '../../types';
import type { CSSProperties } from 'react';
import './style.css';

interface GroupBadgeProps {
  group: Group | null;
}

export default function GroupBadge({ group }: GroupBadgeProps) {
  if (!group) {
    return (
      <span className="group-badge group-badge-empty">
        未分组
      </span>
    );
  }

  return (
    <span
      className="group-badge"
      style={{
        '--group-color': group.color,
        background: `color-mix(in srgb, ${group.color} 14%, transparent)`,
        color: group.color,
        borderColor: `color-mix(in srgb, ${group.color} 28%, transparent)`,
      } as CSSProperties}
    >
      <span className="group-badge-icon">{group.icon}</span>
      {group.name}
    </span>
  );
}
