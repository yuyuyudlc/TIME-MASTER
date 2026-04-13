import './style.css';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export default function ToggleSwitch({
  checked,
  onChange,
  disabled = false,
}: ToggleSwitchProps) {
  return (
    <button
      className={`toggle-switch ${checked ? 'active' : ''}`}
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      type="button"
      role="switch"
      aria-checked={checked}
    >
      <div className="toggle-switch-knob" />
    </button>
  );
}
