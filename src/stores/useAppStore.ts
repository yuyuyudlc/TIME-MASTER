/* ═══════════════════════════════════════════════════════════════════
   TIME-MASTER — Zustand Global Store
   连接 Rust 后端与 React 前端状态
   ═══════════════════════════════════════════════════════════════════ */

import { create } from 'zustand';
import type { ProcessRecord, Group, TrackingStatus, DailyRecord, AppSettings } from '../types';
import * as api from '../utils/api';

interface AppState {
  /* ── Data ─────────────────────────────────────────────────────── */
  processes: ProcessRecord[];
  groups: Group[];
  dailyRecords: DailyRecord[];
  trackingStatus: TrackingStatus;
  settings: AppSettings | null;

  /* ── Data Fetching ────────────────────────────────────────────── */
  loadInitialData: () => Promise<void>;
  fetchProcesses: () => Promise<void>;
  fetchGroups: () => Promise<void>;
  fetchDailyRecords: () => Promise<void>;
  fetchTrackingStatus: () => Promise<void>;

  /* ── Actions — Process ───────────────────────────────────────── */
  addProcess: (name: string, displayName: string | null, groupId: number | null, enableRunning: boolean) => Promise<void>;
  updateProcess: (name: string, updates: { displayName?: string | null; groupId?: number | null; enableRunning?: boolean }) => Promise<void>;
  deleteProcess: (name: string) => Promise<void>;

  /* ── Actions — Group ─────────────────────────────────────────── */
  addGroup: (name: string, color: string, icon: string) => Promise<void>;
  updateGroup: (id: number, name: string, color: string, icon: string) => Promise<void>;
  deleteGroup: (id: number) => Promise<void>;

  /* ── Actions — Tracking ──────────────────────────────────────── */
  toggleTracking: () => Promise<void>;

  /* ── Actions — Settings ──────────────────────────────────────── */
  fetchSettings: () => Promise<void>;
  updateSettings: (settings: AppSettings) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  processes: [],
  groups: [],
  dailyRecords: [],
  settings: null,
  trackingStatus: {
    isRunning: false,
    currentFocus: null,
    sessionDuration: 0,
  },

  loadInitialData: async () => {
    const { fetchProcesses, fetchGroups, fetchDailyRecords, fetchTrackingStatus, fetchSettings } = get();
    await Promise.all([
      fetchProcesses(),
      fetchGroups(),
      fetchDailyRecords(),
      fetchTrackingStatus(),
      fetchSettings()
    ]);
  },

  fetchProcesses: async () => {
    const processes = await api.getAllProcesses();
    set({ processes });
  },

  fetchGroups: async () => {
    const groups = await api.getAllGroups();
    set({ groups });
  },

  fetchDailyRecords: async () => {
    const dailyRecords = await api.getAllDailyRecords();
    set({ dailyRecords });
  },

  fetchTrackingStatus: async () => {
    try {
      const trackingStatus = await api.getTrackingStatus();
      set({ trackingStatus });
    } catch(e) {
      console.error(e);
    }
  },

  fetchSettings: async () => {
    try {
      const settings = await api.getSettings();
      set({ settings });
    } catch(e) {
      console.error(e);
    }
  },

  addProcess: async (name, displayName, groupId, enableRunning) => {
    await api.addTrackedProcess(name, displayName, groupId, enableRunning);
    await get().fetchProcesses();
  },

  updateProcess: async (name, updates) => {
    await api.updateProcess(name, updates.displayName, updates.groupId, updates.enableRunning);
    await get().fetchProcesses();
  },

  deleteProcess: async (name) => {
    await api.deleteProcess(name);
    await get().fetchProcesses();
    await get().fetchDailyRecords();
  },

  addGroup: async (name, color, icon) => {
    await api.createGroup(name, color, icon);
    await get().fetchGroups();
  },

  updateGroup: async (id, name, color, icon) => {
    await api.updateGroup(id, name, color, icon);
    await get().fetchGroups();
  },

  deleteGroup: async (id) => {
    await api.deleteGroup(id);
    await get().fetchGroups();
    await get().fetchProcesses(); // Update processes with null group_id
  },

  toggleTracking: async () => {
    const { trackingStatus, fetchTrackingStatus } = get();
    if (trackingStatus.isRunning) {
      await api.stopTracking();
    } else {
      await api.startTracking();
    }
    await fetchTrackingStatus();
  },

  updateSettings: async (settings) => {
    await api.updateSettings(settings);
    await get().fetchSettings();
  }
}));
