// ═══════════════════════════════════════════════════════════════════
// TIME-MASTER — Tracking Commands
// ═══════════════════════════════════════════════════════════════════

use tauri::State;
use crate::state::AppState;
use crate::models::TrackingStatus;

/// 启动追踪引擎
#[tauri::command]
pub async fn start_tracking(state: State<'_, AppState>) -> Result<(), String> {
    let engine = state.engine.clone();

    // 检查是否已在运行
    let status = engine.get_status().await;
    if status.is_running {
        return Ok(());
    }

    tauri::async_runtime::spawn(async move {
        engine.start().await;
    });

    Ok(())
}

/// 停止追踪引擎
#[tauri::command]
pub async fn stop_tracking(state: State<'_, AppState>) -> Result<(), String> {
    state.engine.stop();
    Ok(())
}

/// 获取追踪状态
#[tauri::command]
pub async fn get_tracking_status(state: State<'_, AppState>) -> Result<TrackingStatus, String> {
    Ok(state.engine.get_status().await)
}
