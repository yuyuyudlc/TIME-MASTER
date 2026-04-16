// ═══════════════════════════════════════════════════════════════════
// TIME-MASTER — Settings Commands
// ═══════════════════════════════════════════════════════════════════

use tauri::{AppHandle, LogicalSize, Manager, Size, State};
use crate::models::AppSettings;
use crate::state::AppState;
use crate::window_theme::apply_window_theme;

const MIN_MAIN_WINDOW_WIDTH: u32 = 600;
const MIN_MAIN_WINDOW_HEIGHT: u32 = 500;

fn normalize_settings(mut settings: AppSettings) -> AppSettings {
    settings.default_window_width = settings.default_window_width.max(MIN_MAIN_WINDOW_WIDTH);
    settings.default_window_height = settings.default_window_height.max(MIN_MAIN_WINDOW_HEIGHT);
    settings
}

/// 获取应用设置
#[tauri::command]
pub async fn get_settings(state: State<'_, AppState>) -> Result<AppSettings, String> {
    let repo = state.repo.lock().await;
    Ok(normalize_settings(repo.get_settings()))
}

/// 更新应用设置
#[tauri::command]
pub async fn update_settings(
    app: AppHandle,
    state: State<'_, AppState>,
    settings: AppSettings,
) -> Result<(), String> {
    let settings = normalize_settings(settings);

    let repo = state.repo.lock().await;
    repo.update_settings(&settings)?;
    drop(repo);

    if let Some(main_window) = app.get_webview_window("main") {
        main_window
            .set_size(Size::Logical(LogicalSize::new(
                settings.default_window_width as f64,
                settings.default_window_height as f64,
            )))
            .map_err(|e| e.to_string())?;
        apply_window_theme(&main_window, &settings.theme_mode)?;
    }

    Ok(())
}
