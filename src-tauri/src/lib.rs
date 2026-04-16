// ═══════════════════════════════════════════════════════════════════
// TIME-MASTER — Tauri Application Entry
// ═══════════════════════════════════════════════════════════════════

mod db;
mod tracker;
mod models;
mod state;
mod commands;
mod window_theme;

use std::sync::Arc;
use tokio::sync::Mutex;
use rusqlite::Connection;

use db::{schema, repository::Repository};
use state::AppState;
use tracker::engine::TrackingEngine;
use window_theme::apply_window_theme;

use tauri::{LogicalSize, Manager, Size};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // 1. 初始化数据库
            let app_data_dir = app.path().app_data_dir()
                .expect("could not resolve app data dir");
            std::fs::create_dir_all(&app_data_dir).unwrap();

            let db_path = app_data_dir.join("app.db");
            log::info!("Database path: {:?}", db_path);

            let conn = Connection::open(&db_path)
                .expect("failed to open database");
            schema::init_db(&conn);

            // 2. 创建 Repository
            let repo = Arc::new(Mutex::new(Repository::new(conn)));

            // 3. 创建追踪引擎
            let engine = Arc::new(TrackingEngine::new(repo.clone()));

            // 4. 注册 managed state
            app.manage(AppState {
                repo,
                engine: engine.clone(),
            });

            if let Some(main_window) = app.get_webview_window("main") {
                let state = app.state::<AppState>();
                let repo = state.repo.blocking_lock();
                let settings = repo.get_settings();
                let _ = main_window.set_size(Size::Logical(LogicalSize::new(
                    settings.default_window_width as f64,
                    settings.default_window_height as f64,
                )));
                let _ = apply_window_theme(&main_window, &settings.theme_mode);
            }

            // 5. 自动启动追踪引擎
            tauri::async_runtime::spawn(async move {
                engine.start().await;
            });

            // 6. 配置系统托盘 (Tray Icon)
            use tauri::menu::{Menu, MenuItem};
            use tauri::tray::TrayIconBuilder;

            let show_i = MenuItem::with_id(app, "show", "显示主界面", true, None::<&str>)?;
            let quit_i = MenuItem::with_id(app, "quit", "退出", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_i, &quit_i])?;

            TrayIconBuilder::new()
                .menu(&menu)
                .show_menu_on_left_click(true)
                .icon(app.default_window_icon().unwrap().clone())
                .on_menu_event(|app, event| {
                    match event.id.as_ref() {
                        "quit" => app.exit(0),
                        "show" => {
                            if let Some(main) = app.get_webview_window("main") {
                                main.show().unwrap();
                                main.set_focus().unwrap();
                            }
                            if let Some(float) = app.get_webview_window("floating") {
                                float.hide().unwrap();
                            }
                        }
                        _ => {}
                    }
                })
                .on_tray_icon_event(|tray, event| {
                    if let tauri::tray::TrayIconEvent::DoubleClick { .. } = event {
                        let app = tray.app_handle();
                        if let Some(main) = app.get_webview_window("main") {
                            main.show().unwrap();
                            main.set_focus().unwrap();
                        }
                        if let Some(float) = app.get_webview_window("floating") {
                            float.hide().unwrap();
                        }
                    }
                })
                .build(app)?;

            Ok(())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::ThemeChanged(_) = event {
                if window.label() == "main" {
                    let state = window.app_handle().state::<AppState>();
                    let repo = state.repo.blocking_lock();
                    let settings = repo.get_settings();
                    if let Some(main_window) = window.app_handle().get_webview_window(window.label()) {
                        let _ = apply_window_theme(&main_window, &settings.theme_mode);
                    }
                }
            }

            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                // 仅拦截 main 的关闭
                if window.label() == "main" {
                    api.prevent_close();
                    window.hide().unwrap();

                    // 显示 floating 浮窗
                    if let Some(float_window) = window.app_handle().get_webview_window("floating") {
                        float_window.show().unwrap();
                    }
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            // ── Tracking ──────────────────────────────────────
            commands::tracking::start_tracking,
            commands::tracking::stop_tracking,
            commands::tracking::get_tracking_status,
            // ── Process ───────────────────────────────────────
            commands::process::get_all_processes,
            commands::process::get_process,
            commands::process::add_tracked_process,
            commands::process::update_process,
            commands::process::delete_process,
            commands::process::get_running_processes,
            commands::process::get_daily_records,
            commands::process::get_all_daily_records,
            // ── Group ─────────────────────────────────────────
            commands::group::get_all_groups,
            commands::group::create_group,
            commands::group::update_group,
            commands::group::delete_group,
            // ── Settings ──────────────────────────────────────
            commands::settings::get_settings,
            commands::settings::update_settings,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
