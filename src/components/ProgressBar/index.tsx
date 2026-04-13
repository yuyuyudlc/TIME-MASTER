import './style.css';

interface ProgressBarProps {
  /** 0-100 百分比 */
  percent: number;
  /** 进度条颜色 */
  color?: string;
}

export default function ProgressBar({
  percent,
  color = 'var(--accent-primary)',
}: ProgressBarProps) {
  const clampedPercent = Math.max(0, Math.min(100, percent));

  return (
    <div className="progress-bar">
      <div
        className="progress-bar-fill"
        style={{
          width: `${clampedPercent}%`,
          background: `linear-gradient(90deg, ${color}, ${color}cc)`,
        }}
      />
    </div>
  );
}
