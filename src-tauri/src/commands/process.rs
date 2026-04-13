// ═══════════════════════════════════════════════════════════════════
// TIME-MASTER — Process Management Commands
// ═══════════════════════════════════════════════════════════════════

use tauri::State;
use sysinfo::{ProcessesToUpdate, System};

use crate::state::AppState;
use crate::models::{ProcessRecord, DailyRecord, RunningProcess};
use crate::tracker::scanner::list_running_processes;

/// 获取所有追踪进程
#[tauri::command]
pub async fn get_all_processes(state: State<'_, AppState>) -> Result<Vec<ProcessRecord>, String> {
    let repo = state.repo.lock().await;
    Ok(repo.get_all_processes())
}

/// 获取单个追踪进程
#[tauri::command]
pub async fn get_process(
    state: State<'_, AppState>,
    name: String,
) -> Result<Option<ProcessRecord>, String> {
    let repo = state.repo.lock().await;
    Ok(repo.get_process(&name))
}

/// 添加进程到追踪列表
#[tauri::command]
pub async fn add_tracked_process(
    state: State<'_, AppState>,
    name: String,
    display_name: Option<String>,
    group_id: Option<i64>,
    enable_running: bool,
) -> Result<ProcessRecord, String> {
    let repo = state.repo.lock().await;
    repo.add_process(
        &name,
        display_name.as_deref(),
        group_id,
        enable_running,
    )
}

/// 更新进程属性
#[tauri::command]
pub async fn update_process(
    state: State<'_, AppState>,
    name: String,
    display_name: Option<String>,
    group_id: Option<Option<i64>>,
    enable_running: Option<bool>,
) -> Result<(), String> {
    let repo = state.repo.lock().await;
    repo.update_process(
        &name,
        display_name.as_deref(),
        group_id,
        enable_running,
    )
}

/// 删除进程及其所有记录
#[tauri::command]
pub async fn delete_process(
    state: State<'_, AppState>,
    name: String,
) -> Result<(), String> {
    let repo = state.repo.lock().await;
    repo.delete_process(&name)
}

/// 获取当前系统运行中的进程列表
#[tauri::command]
pub async fn get_running_processes(
    state: State<'_, AppState>,
) -> Result<Vec<RunningProcess>, String> {
    // 创建临时 System 实例刷新进程列表
    let mut sys = System::new();
    sys.refresh_processes(ProcessesToUpdate::All, true);

    let repo = state.repo.lock().await;
    let tracked: Vec<String> = repo
        .get_all_processes()
        .iter()
        .map(|p| p.process_name.clone())
        .collect();

    Ok(list_running_processes(&sys, &tracked))
}

/// 获取某进程最近 N 天的每日记录
#[tauri::command]
pub async fn get_daily_records(
    state: State<'_, AppState>,
    process_name: String,
    days: i32,
) -> Result<Vec<DailyRecord>, String> {
    let repo = state.repo.lock().await;
    Ok(repo.get_daily_records(&process_name, days))
}

/// 获取全部每日记录
#[tauri::command]
pub async fn get_all_daily_records(
    state: State<'_, AppState>,
) -> Result<Vec<DailyRecord>, String> {
    let repo = state.repo.lock().await;
    Ok(repo.get_all_daily_records())
}
