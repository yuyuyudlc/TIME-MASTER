import { useState, useEffect } from 'react';
import Modal from '../../../../components/Modal';
import type { Group } from '../../../../types';
import './style.css';

const presetColors = [
  '#FF6B9D', '#FF8A65', '#FFD54F', '#81C784',
  '#4ECDC4', '#64B5F6', '#7C3AED', '#BA68C8',
  '#F06292', '#E57373',
];

const presetIcons = ['🎮', '☕', '💼', '🎵', '📖', '🎬', '🏃', '🎨', '📝', '⭐', '🔧', '🌐'];

interface GroupFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: { name: string; color: string; icon: string }) => void;
  /** 编辑模式下传入已有的 group */
  editGroup?: Group | null;
}

export default function GroupFormModal({ open, onClose, onSave, editGroup }: GroupFormModalProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(presetColors[0]);
  const [icon, setIcon] = useState(presetIcons[0]);

  useEffect(() => {
    if (open) {
      if (editGroup) {
        setName(editGroup.name);
        setColor(editGroup.color);
        setIcon(editGroup.icon);
      } else {
        setName('');
        setColor(presetColors[0]);
        setIcon(presetIcons[0]);
      }
    }
  }, [open, editGroup]);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({ name: name.trim(), color, icon });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editGroup ? '编辑分组' : '新建分组'}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>取消</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={!name.trim()}>
            {editGroup ? '保存' : '创建'}
          </button>
        </>
      }
    >
      <div className="group-form-row">
        <span className="group-form-label">名称</span>
        <input
          className="input"
          type="text"
          placeholder="分组名称"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
      </div>

      <div className="group-form-row">
        <span className="group-form-label">颜色</span>
        <div className="group-form-colors">
          {presetColors.map((c) => (
            <div
              key={c}
              className={`group-form-color ${color === c ? 'selected' : ''}`}
              style={{ background: c, color: c }}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
      </div>

      <div className="group-form-row">
        <span className="group-form-label">图标</span>
        <div className="group-form-icons">
          {presetIcons.map((i) => (
            <div
              key={i}
              className={`group-form-icon ${icon === i ? 'selected' : ''}`}
              onClick={() => setIcon(i)}
            >
              {i}
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
