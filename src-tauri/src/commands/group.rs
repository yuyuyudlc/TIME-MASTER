// ═══════════════════════════════════════════════════════════════════
// TIME-MASTER — Group Management Commands
// ═══════════════════════════════════════════════════════════════════

use tauri::State;
use crate::state::AppState;
use crate::models::Group;

/// 获取所有分组
#[tauri::command]
pub async fn get_all_groups(state: State<'_, AppState>) -> Result<Vec<Group>, String> {
    let repo = state.repo.lock().await;
    Ok(repo.get_all_groups())
}

/// 创建分组
#[tauri::command]
pub async fn create_group(
    state: State<'_, AppState>,
    name: String,
    color: String,
    icon: String,
) -> Result<Group, String> {
    let repo = state.repo.lock().await;
    repo.create_group(&name, &color, &icon)
}

/// 更新分组
#[tauri::command]
pub async fn update_group(
    state: State<'_, AppState>,
    id: i64,
    name: String,
    color: String,
    icon: String,
) -> Result<(), String> {
    let repo = state.repo.lock().await;
    repo.update_group(id, &name, &color, &icon)
}

/// 删除分组
#[tauri::command]
pub async fn delete_group(
    state: State<'_, AppState>,
    id: i64,
) -> Result<(), String> {
    let repo = state.repo.lock().await;
    repo.delete_group(id)
}
