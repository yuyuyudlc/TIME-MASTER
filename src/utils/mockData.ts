/* ═══════════════════════════════════════════════════════════════════
   TIME-MASTER — Mock Data for Frontend Development
   ═══════════════════════════════════════════════════════════════════ */

import type { Group, ProcessRecord, DailyRecord, RunningProcess, TrackingStatus } from '../types';
import { getRecentDays } from './time';

/* ── Groups ──────────────────────────────────────────────────────── */
export const mockGroups: Group[] = [
  { id: 1, name: 'Galgame', color: '#FF6B9D', icon: '🎮', sortOrder: 0 },
  { id: 2, name: '日常', color: '#4ECDC4', icon: '☕', sortOrder: 1 },
  { id: 3, name: '工作', color: '#7C3AED', icon: '💼', sortOrder: 2 },
];

/* ── Process Records ─────────────────────────────────────────────── */
export const mockProcesses: ProcessRecord[] = [
  {
    id: 1,
    processName: 'malie.exe',
    displayName: 'つくよりの月',
    groupId: 1,
    enableRunningMode: false,
    focusSeconds: 73800,
    runningSeconds: 0,
    lastSeen: '2026-04-13T01:20:00',
    createdAt: '2026-04-01T00:00:00',
  },
  {
    id: 2,
    processName: 'SiglusEngine.exe',
    displayName: 'RIDDLE JOKER',
    groupId: 1,
    enableRunningMode: false,
    focusSeconds: 54000,
    runningSeconds: 0,
    lastSeen: '2026-04-12T23:00:00',
    createdAt: '2026-04-05T00:00:00',
  },
  {
    id: 3,
    processName: 'chrome.exe',
    displayName: 'Google Chrome',
    groupId: 2,
    enableRunningMode: true,
    focusSeconds: 6120,
    runningSeconds: 11100,
    lastSeen: '2026-04-13T01:22:00',
    createdAt: '2026-04-01T00:00:00',
  },
  {
    id: 4,
    processName: 'Code.exe',
    displayName: 'Visual Studio Code',
    groupId: 3,
    enableRunningMode: true,
    focusSeconds: 1800,
    runningSeconds: 14760,
    lastSeen: '2026-04-13T01:22:00',
    createdAt: '2026-04-01T00:00:00',
  },
  {
    id: 5,
    processName: 'cloudmusic.exe',
    displayName: '网易云音乐',
    groupId: 2,
    enableRunningMode: true,
    focusSeconds: 600,
    runningSeconds: 86400,
    lastSeen: '2026-04-13T01:00:00',
    createdAt: '2026-04-01T00:00:00',
  },
  {
    id: 6,
    processName: 'BGI.exe',
    displayName: '千恋＊万花',
    groupId: 1,
    enableRunningMode: false,
    focusSeconds: 36000,
    runningSeconds: 0,
    lastSeen: '2026-04-10T22:00:00',
    createdAt: '2026-04-02T00:00:00',
  },
  {
    id: 7,
    processName: 'Discord.exe',
    displayName: 'Discord',
    groupId: 2,
    enableRunningMode: true,
    focusSeconds: 3600,
    runningSeconds: 28800,
    lastSeen: '2026-04-13T00:30:00',
    createdAt: '2026-04-01T00:00:00',
  },
  {
    id: 8,
    processName: 'Notion.exe',
    displayName: 'Notion',
    groupId: 3,
    enableRunningMode: false,
    focusSeconds: 7200,
    runningSeconds: 0,
    lastSeen: '2026-04-12T18:00:00',
    createdAt: '2026-04-03T00:00:00',
  },
];

/* ── Daily Records ───────────────────────────────────────────────── */
function generateDailyRecords(): DailyRecord[] {
  const days = getRecentDays(14);
  const records: DailyRecord[] = [];
  let idCounter = 1;

  for (const proc of mockProcesses) {
    for (const day of days) {
      // 随机生成每日时长数据
      const baseFocus = Math.floor(Math.random() * 7200) + 600;
      const baseRunning = proc.enableRunningMode
        ? Math.floor(Math.random() * 14400) + 1800
        : 0;

      records.push({
        id: idCounter++,
        processName: proc.processName,
        date: day,
        focusSeconds: baseFocus,
        runningSeconds: baseRunning,
      });
    }
  }

  return records;
}

export const mockDailyRecords: DailyRecord[] = generateDailyRecords();

/**
 * 获取某进程某天的焦点时长
 */
export function getDailyFocusSeconds(processName: string, date: string): number {
  const record = mockDailyRecords.find(
    r => r.processName === processName && r.date === date
  );
  return record?.focusSeconds ?? 0;
}

/**
 * 获取所有进程某天的总焦点时长
 */
export function getTotalDailyFocusSeconds(date: string): number {
  return mockDailyRecords
    .filter(r => r.date === date)
    .reduce((sum, r) => sum + r.focusSeconds, 0);
}

/* ── Running Processes (for AddProcessModal) ─────────────────────── */
export const mockRunningProcesses: RunningProcess[] = [
  { name: 'malie.exe', pid: 12340, memoryMb: 256, alreadyTracked: true },
  { name: 'chrome.exe', pid: 5678, memoryMb: 1024, alreadyTracked: true },
  { name: 'Code.exe', pid: 9012, memoryMb: 512, alreadyTracked: true },
  { name: 'spotify.exe', pid: 3456, memoryMb: 180, alreadyTracked: false },
  { name: 'steam.exe', pid: 7890, memoryMb: 320, alreadyTracked: false },
  { name: 'WeChat.exe', pid: 2345, memoryMb: 220, alreadyTracked: false },
  { name: 'Telegram.exe', pid: 6789, memoryMb: 150, alreadyTracked: false },
  { name: 'firefox.exe', pid: 4567, memoryMb: 780, alreadyTracked: false },
  { name: 'OBS64.exe', pid: 8901, memoryMb: 400, alreadyTracked: false },
  { name: 'Typora.exe', pid: 1234, memoryMb: 90, alreadyTracked: false },
];

/* ── Tracking Status ─────────────────────────────────────────────── */
export const mockTrackingStatus: TrackingStatus = {
  isRunning: true,
  currentFocus: 'malie.exe',
  sessionDuration: 1935,
};
