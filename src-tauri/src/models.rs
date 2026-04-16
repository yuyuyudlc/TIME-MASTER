// ═══════════════════════════════════════════════════════════════════
// TIME-MASTER — Data Models
// 与前端 types/index.ts 完全对齐
// ═══════════════════════════════════════════════════════════════════

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub enum AppThemeMode {
    Light,
    Dark,
    System,
}

/// 进程追踪记录
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProcessRecord {
    pub id: i64,
    /// 进程名 (如 "malie.exe")，作为唯一标识
    pub process_name: String,
    /// 用户自定义显示名
    pub display_name: Option<String>,
    /// 所属分组 ID
    pub group_id: Option<i64>,
    /// 是否启用运行时长记录
    pub enable_running_mode: bool,
    /// 焦点总时长（秒）
    pub focus_seconds: i64,
    /// 运行总时长（秒）
    pub running_seconds: i64,
    /// 最后一次检测到的时间
    pub last_seen: Option<String>,
    /// 首次记录时间
    pub created_at: String,
}

/// 每日统计记录
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DailyRecord {
    pub id: i64,
    pub process_name: String,
    /// 日期 "YYYY-MM-DD"
    pub date: String,
    /// 当日焦点时长（秒）
    pub focus_seconds: i64,
    /// 当日运行时长（秒）
    pub running_seconds: i64,
}

/// 分组
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Group {
    pub id: i64,
    /// 分组名称
    pub name: String,
    /// 分组颜色 (Hex)
    pub color: String,
    /// 分组图标 (Emoji)
    pub icon: String,
    /// 排序顺序
    pub sort_order: i64,
}

/// 应用设置
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppSettings {
    /// 检测间隔 (ms)
    pub tick_interval_ms: u64,
    /// 开机自启
    pub auto_start: bool,
    /// 最小化到托盘
    pub minimize_to_tray: bool,
    /// 启动时最小化
    pub start_minimized: bool,
    /// 主题模式
    pub theme_mode: AppThemeMode,
    /// 默认窗口宽度 (px)
    pub default_window_width: u32,
    /// 默认窗口高度 (px)
    pub default_window_height: u32,
}

impl Default for AppSettings {
    fn default() -> Self {
        Self {
            tick_interval_ms: 1000,
            auto_start: false,
            minimize_to_tray: true,
            start_minimized: false,
            theme_mode: AppThemeMode::System,
            default_window_width: 800,
            default_window_height: 600,
        }
    }
}

/// 追踪引擎状态
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TrackingStatus {
    /// 追踪引擎是否正在运行
    pub is_running: bool,
    /// 当前焦点进程名
    pub current_focus: Option<String>,
    /// 本次追踪已持续时间（秒）
    pub session_duration: i64,
}

/// 系统中正在运行的进程信息
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RunningProcess {
    /// 进程名
    pub name: String,
    /// 进程 PID
    pub pid: u32,
    /// 内存占用 (MB)
    pub memory_mb: f64,
    /// 是否已在追踪列表中
    pub already_tracked: bool,
}
