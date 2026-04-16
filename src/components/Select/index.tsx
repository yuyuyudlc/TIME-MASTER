import { ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import type { ReactNode } from 'react';
import './style.css';

export interface SelectOption<T extends string | number = string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface SelectProps<T extends string | number = string> {
  options: SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  icon?: ReactNode;
  /** compact 模式用于工具栏小按钮, default 模式用于表单 */
  variant?: 'default' | 'compact';
  className?: string;
  id?: string;
}

export default function Select<T extends string | number = string>({
  options,
  value,
  onChange,
  icon,
  variant = 'default',
  className = '',
  id,
}: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((o) => o.value === value);

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  // 键盘支持
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpen((prev) => !prev);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div
      ref={ref}
      id={id}
      className={`custom-select ${variant} ${open ? 'open' : ''} ${className}`}
    >
      <button
        type="button"
        className="custom-select-trigger"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {icon && <span className="custom-select-icon">{icon}</span>}
        {selectedOption?.icon && (
          <span className="custom-select-option-icon">{selectedOption.icon}</span>
        )}
        <span className="custom-select-label">{selectedOption?.label ?? ''}</span>
        <ChevronDown size={12} className="custom-select-chevron" />
      </button>

      {open && (
        <div className="custom-select-dropdown" role="listbox">
          {options.map((option) => (
            <div
              key={String(option.value)}
              className={`custom-select-option ${option.value === value ? 'active' : ''}`}
              role="option"
              aria-selected={option.value === value}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              {option.icon && (
                <span className="custom-select-option-icon">{option.icon}</span>
              )}
              <span>{option.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
