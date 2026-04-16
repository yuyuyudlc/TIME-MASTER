/* ═══════════════════════════════════════════════════════════════════
   TIME-MASTER — TypeScript Type Definitions
   ═══════════════════════════════════════════════════════════════════ */

/** 进程追踪记录 */
export interface ProcessRecord {
  id: number;
  /** 进程名 (如 "malie.exe")，作为唯一标识 */
  processName: string;
  /** 用户自定义显示名 (如 "つくよりの月") */
  displayName: string | null;
  /** 所属分组 ID */
  groupId: number | null;
  /** 是否启用运行时长记录 */
  enableRunningMode: boolean;
  /** 焦点总时长（秒） */
  focusSeconds: number;
  /** 运行总时长（秒），仅 enableRunningMode=true 时有数据 */
  runningSeconds: number;
  /** 最后一次检测到的时间 */
  lastSeen: string | null;
  /** 首次记录时间 */
  createdAt: string;
}

/** 每日统计记录 */
export interface DailyRecord {
  id: number;
  processName: string;
  /** 日期 "YYYY-MM-DD" */
  date: string;
  /** 当日焦点时长（秒） */
  focusSeconds: number;
  /** 当日运行时长（秒） */
  runningSeconds: number;
}

/** 分组 */
export interface Group {
  id: number;
  /** 分组名称 */
  name: string;
  /** 分组颜色 (Hex) */
  color: string;
  /** 分组图标 (Emoji) */
  icon: string;
  /** 排序顺序 */
  sortOrder: number;
}

/** 应用设置 */
export type AppThemeMode = 'light' | 'dark' | 'system';

/** 应用设置 */
export interface AppSettings {
  /** 检测间隔 (ms) */
  tickIntervalMs: number;
  /** 开机自启 */
  autoStart: boolean;
  /** 最小化到托盘 */
  minimizeToTray: boolean;
  /** 启动时最小化 */
  startMinimized: boolean;
  /** 主题模式 */
  themeMode: AppThemeMode;
  /** 默认窗口宽度 (px) */
  defaultWindowWidth: number;
  /** 默认窗口高度 (px) */
  defaultWindowHeight: number;
}

/** 追踪引擎状态 */
export interface TrackingStatus {
  /** 追踪引擎是否正在运行 */
  isRunning: boolean;
  /** 当前焦点进程名 */
  currentFocus: string | null;
  /** 本次追踪已持续时间（秒） */
  sessionDuration: number;
}

/** 系统中正在运行的进程信息 */
export interface RunningProcess {
  /** 进程名 */
  name: string;
  /** 进程 PID */
  pid: number;
  /** 内存占用 (MB) */
  memoryMb: number;
  /** 是否已在追踪列表中 */
  alreadyTracked: boolean;
}

/** 排序方式 */
export type SortBy = 'focusToday' | 'focusTotal' | 'name' | 'runningToday';

/** 排序方向 */
export type SortDirection = 'asc' | 'desc';
