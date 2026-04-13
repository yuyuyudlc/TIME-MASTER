import { formatTime, formatTimeFull, formatTimeShort } from '../../utils/time';

interface TimeDisplayProps {
  /** 总秒数 */
  seconds: number;
  /** 显示格式 */
  format?: 'normal' | 'full' | 'short';
  /** 额外 className */
  className?: string;
}

/**
 * 时间格式化显示组件
 * - normal: "5h 32m"
 * - full:   "05:32:15"
 * - short:  "5h"
 */
export default function TimeDisplay({
  seconds,
  format = 'normal',
  className = '',
}: TimeDisplayProps) {
  const formatted =
    format === 'full'
      ? formatTimeFull(seconds)
      : format === 'short'
        ? formatTimeShort(seconds)
        : formatTime(seconds);

  return <span className={className}>{formatted}</span>;
}
