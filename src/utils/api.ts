/* ═══════════════════════════════════════════════════════════════════
   TIME-MASTER — API Layer (Tauri invoke)
   与 Rust 后端进行 IPC 通信的封装
   ═══════════════════════════════════════════════════════════════════ */

import { invoke } from '@tauri-apps/api/core';
import type { ProcessRecord, Group, TrackingStatus, DailyRecord, RunningProcess, AppSettings } from '../types';

// ── Tracking ──────────────────────────────────────────────────────

export async function startTracking(): Promise<void> {
  return invoke('start_tracking');
}

export async function stopTracking(): Promise<void> {
  return invoke('stop_tracking');
}

export async function getTrackingStatus(): Promise<TrackingStatus> {
  return invoke('get_tracking_status');
}

// ── Process ───────────────────────────────────────────────────────

export async function getAllProcesses(): Promise<ProcessRecord[]> {
  return invoke('get_all_processes');
}

export async function getProcess(name: string): Promise<ProcessRecord | null> {
  return invoke('get_process', { name });
}

export async function addTrackedProcess(
  name: string,
  displayName: string | null,
  groupId: number | null,
  enableRunning: boolean
): Promise<ProcessRecord> {
  return invoke('add_tracked_process', { name, displayName, groupId, enableRunning });
}

export async function updateProcess(
  name: string,
  displayName?: string | null,
  groupId?: number | null,
  enableRunning?: boolean
): Promise<void> {
  return invoke('update_process', { name, displayName, groupId, enableRunning });
}

export async function deleteProcess(name: string): Promise<void> {
  return invoke('delete_process', { name });
}

export async function getRunningProcesses(): Promise<RunningProcess[]> {
  return invoke('get_running_processes');
}

export async function getDailyRecords(processName: string, days: number): Promise<DailyRecord[]> {
  return invoke('get_daily_records', { processName, days });
}

export async function getAllDailyRecords(): Promise<DailyRecord[]> {
  return invoke('get_all_daily_records');
}

// ── Group ─────────────────────────────────────────────────────────

export async function getAllGroups(): Promise<Group[]> {
  return invoke('get_all_groups');
}

export async function createGroup(name: string, color: string, icon: string): Promise<Group> {
  return invoke('create_group', { name, color, icon });
}

export async function updateGroup(id: number, name: string, color: string, icon: string): Promise<void> {
  return invoke('update_group', { id, name, color, icon });
}

export async function deleteGroup(id: number): Promise<void> {
  return invoke('delete_group', { id });
}

// ── Settings ──────────────────────────────────────────────────────

export async function getSettings(): Promise<AppSettings> {
  return invoke('get_settings');
}

export async function updateSettings(settings: AppSettings): Promise<void> {
  return invoke('update_settings', { settings });
}
