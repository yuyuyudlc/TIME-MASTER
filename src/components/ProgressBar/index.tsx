import './style.css';

interface ProgressBarProps {
  /** 0-100 百分比 */
  percent: number;
  /** 进度条颜色 */
  color?: string;
}

export default function ProgressBar({
  percent,
  color,
}: ProgressBarProps) {
  const clampedPercent = Math.max(0, Math.min(100, percent));
  const background = color
    ? `linear-gradient(90deg, ${color}, ${color}cc)`
    : 'linear-gradient(90deg, var(--progress-start), var(--progress-end))';

  return (
    <div className="progress-bar">
      <div
        className="progress-bar-fill"
        style={{
          width: `${clampedPercent}%`,
          background,
        }}
      />
    </div>
  );
}
