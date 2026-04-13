// ═══════════════════════════════════════════════════════════════════
// TIME-MASTER — Settings Commands
// ═══════════════════════════════════════════════════════════════════

use tauri::State;
use crate::state::AppState;
use crate::models::AppSettings;

/// 获取应用设置
#[tauri::command]
pub async fn get_settings(state: State<'_, AppState>) -> Result<AppSettings, String> {
    let repo = state.repo.lock().await;
    Ok(repo.get_settings())
}

/// 更新应用设置
#[tauri::command]
pub async fn update_settings(
    state: State<'_, AppState>,
    settings: AppSettings,
) -> Result<(), String> {
    let repo = state.repo.lock().await;
    repo.update_settings(&settings)
}
