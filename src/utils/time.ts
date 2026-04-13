/* ═══════════════════════════════════════════════════════════════════
   TIME-MASTER — Time Formatting Utilities
   ═══════════════════════════════════════════════════════════════════ */

/**
 * 将秒数格式化为 "Xh Xm" 或 "Xm Xs" 格式
 * - >= 1h: 显示 "Xh Xm"
 * - < 1h:  显示 "Xm Xs"
 * - < 1m:  显示 "Xs"
 */
export function formatTime(totalSeconds: number): string {
  if (totalSeconds < 0) return '0s';

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  if (minutes > 0) {
    return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
  }
  return `${seconds}s`;
}

/**
 * 将秒数格式化为完整的 "HH:MM:SS" 格式
 * 适用于状态栏的计时器显示
 */
export function formatTimeFull(totalSeconds: number): string {
  if (totalSeconds < 0) return '00:00:00';

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map(v => v.toString().padStart(2, '0'))
    .join(':');
}

/**
 * 将秒数格式化为紧凑格式（短）
 * 仅显示最大单位，适合卡片上small text
 * - >= 1h: "Xh"
 * - < 1h: "Xm"
 * - < 1m: "<1m"
 */
export function formatTimeShort(totalSeconds: number): string {
  if (totalSeconds < 0) return '0';

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (hours > 0) return `${hours}h`;
  if (minutes > 0) return `${minutes}m`;
  return '<1m';
}

/**
 * 获取今天的日期字符串 "YYYY-MM-DD"
 */
export function getTodayStr(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 获取最近 N 天的日期字符串数组
 */
export function getRecentDays(count: number): string[] {
  const days: string[] = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    days.push(`${year}-${month}-${day}`);
  }
  return days;
}

/**
 * 格式化日期为短格式 "M/D"
 */
export function formatDateShort(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parseInt(parts[1])}/${parseInt(parts[2])}`;
}

/**
 * 计算与"昨天"的时长差值
 * @returns 正数表示今天更多，负数表示昨天更多
 */
export function getDayDifference(todaySeconds: number, yesterdaySeconds: number): number {
  return todaySeconds - yesterdaySeconds;
}
