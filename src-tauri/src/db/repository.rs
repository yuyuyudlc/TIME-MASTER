// ═══════════════════════════════════════════════════════════════════
// TIME-MASTER — Database Repository (CRUD Operations)
// ═══════════════════════════════════════════════════════════════════

use rusqlite::{params, Connection};
use chrono::Local;

use crate::models::{AppSettings, AppThemeMode, DailyRecord, Group, ProcessRecord};

pub struct Repository {
    conn: Connection,
}

impl Repository {
    pub fn new(conn: Connection) -> Self {
        Self { conn }
    }

    // ═══════════════════════════════════════════════════════════════
    // Process CRUD
    // ═══════════════════════════════════════════════════════════════

    /// 获取所有追踪进程
    pub fn get_all_processes(&self) -> Vec<ProcessRecord> {
        let mut stmt = self.conn
            .prepare(
                "SELECT id, process_name, display_name, group_id, enable_running,
                        focus_seconds, running_seconds, last_seen, created_at
                 FROM processes ORDER BY focus_seconds DESC"
            )
            .unwrap();

        stmt.query_map([], |row| {
            let enable_running: i32 = row.get(4)?;
            Ok(ProcessRecord {
                id: row.get(0)?,
                process_name: row.get(1)?,
                display_name: row.get(2)?,
                group_id: row.get(3)?,
                enable_running_mode: enable_running != 0,
                focus_seconds: row.get(5)?,
                running_seconds: row.get(6)?,
                last_seen: row.get(7)?,
                created_at: row.get(8)?,
            })
        })
        .unwrap()
        .filter_map(|r| r.ok())
        .collect()
    }

    /// 获取单个进程
    pub fn get_process(&self, name: &str) -> Option<ProcessRecord> {
        self.conn
            .query_row(
                "SELECT id, process_name, display_name, group_id, enable_running,
                        focus_seconds, running_seconds, last_seen, created_at
                 FROM processes WHERE process_name = ?1",
                params![name],
                |row| {
                    let enable_running: i32 = row.get(4)?;
                    Ok(ProcessRecord {
                        id: row.get(0)?,
                        process_name: row.get(1)?,
                        display_name: row.get(2)?,
                        group_id: row.get(3)?,
                        enable_running_mode: enable_running != 0,
                        focus_seconds: row.get(5)?,
                        running_seconds: row.get(6)?,
                        last_seen: row.get(7)?,
                        created_at: row.get(8)?,
                    })
                },
            )
            .ok()
    }

    /// 添加追踪进程
    pub fn add_process(
        &self,
        name: &str,
        display_name: Option<&str>,
        group_id: Option<i64>,
        enable_running: bool,
    ) -> Result<ProcessRecord, String> {
        let now = Local::now().to_rfc3339();
        let enable_int = if enable_running { 1 } else { 0 };

        self.conn
            .execute(
                "INSERT INTO processes (process_name, display_name, group_id, enable_running, created_at)
                 VALUES (?1, ?2, ?3, ?4, ?5)",
                params![name, display_name, group_id, enable_int, now],
            )
            .map_err(|e| format!("Failed to add process: {}", e))?;

        self.get_process(name)
            .ok_or_else(|| "Process not found after insert".to_string())
    }

    /// 更新进程属性
    pub fn update_process(
        &self,
        name: &str,
        display_name: Option<&str>,
        group_id: Option<Option<i64>>,
        enable_running: Option<bool>,
    ) -> Result<(), String> {
        // 使用动态 SQL 只更新传入的字段
        if let Some(dn) = display_name {
            self.conn
                .execute(
                    "UPDATE processes SET display_name = ?1 WHERE process_name = ?2",
                    params![dn, name],
                )
                .map_err(|e| e.to_string())?;
        }

        if let Some(gid) = group_id {
            self.conn
                .execute(
                    "UPDATE processes SET group_id = ?1 WHERE process_name = ?2",
                    params![gid, name],
                )
                .map_err(|e| e.to_string())?;
        }

        if let Some(er) = enable_running {
            let er_int = if er { 1 } else { 0 };
            self.conn
                .execute(
                    "UPDATE processes SET enable_running = ?1 WHERE process_name = ?2",
                    params![er_int, name],
                )
                .map_err(|e| e.to_string())?;
        }

        Ok(())
    }

    /// 删除进程 (及其 daily_records)
    pub fn delete_process(&self, name: &str) -> Result<(), String> {
        self.conn
            .execute("DELETE FROM daily_records WHERE process_name = ?1", params![name])
            .map_err(|e| e.to_string())?;
        self.conn
            .execute("DELETE FROM processes WHERE process_name = ?1", params![name])
            .map_err(|e| e.to_string())?;
        Ok(())
    }

    /// 该进程是否在追踪列表中
    pub fn is_process_tracked(&self, name: &str) -> bool {
        self.conn
            .query_row(
                "SELECT COUNT(*) FROM processes WHERE process_name = ?1",
                params![name],
                |row| row.get::<_, i64>(0),
            )
            .unwrap_or(0)
            > 0
    }

    /// 获取所有启用 Running 模式的进程名列表
    pub fn get_running_mode_processes(&self) -> Vec<String> {
        let mut stmt = self.conn
            .prepare("SELECT process_name FROM processes WHERE enable_running = 1")
            .unwrap();

        stmt.query_map([], |row| row.get(0))
            .unwrap()
            .filter_map(|r| r.ok())
            .collect()
    }

    // ═══════════════════════════════════════════════════════════════
    // 追踪引擎专用 — 每秒调用
    // ═══════════════════════════════════════════════════════════════

    /// 焦点 +1 秒
    pub fn add_focus_second(&self, process_name: &str) {
        let today = Local::now().format("%Y-%m-%d").to_string();
        let now = Local::now().to_rfc3339();

        // 更新 processes 总计
        let _ = self.conn.execute(
            "UPDATE processes SET focus_seconds = focus_seconds + 1,
             last_seen = ?1 WHERE process_name = ?2",
            params![now, process_name],
        );

        // UPSERT daily_records
        let _ = self.conn.execute(
            "INSERT INTO daily_records (process_name, date, focus_seconds, running_seconds)
             VALUES (?1, ?2, 1, 0)
             ON CONFLICT(process_name, date) DO UPDATE
             SET focus_seconds = focus_seconds + 1",
            params![process_name, today],
        );
    }

    /// 运行 +1 秒
    pub fn add_running_second(&self, process_name: &str) {
        let today = Local::now().format("%Y-%m-%d").to_string();

        let _ = self.conn.execute(
            "UPDATE processes SET running_seconds = running_seconds + 1
             WHERE process_name = ?1",
            params![process_name],
        );

        let _ = self.conn.execute(
            "INSERT INTO daily_records (process_name, date, focus_seconds, running_seconds)
             VALUES (?1, ?2, 0, 1)
             ON CONFLICT(process_name, date) DO UPDATE
             SET running_seconds = running_seconds + 1",
            params![process_name, today],
        );
    }

    // ═══════════════════════════════════════════════════════════════
    // Daily Records
    // ═══════════════════════════════════════════════════════════════

    /// 获取所有每日记录
    pub fn get_all_daily_records(&self) -> Vec<DailyRecord> {
        let mut stmt = self.conn
            .prepare(
                "SELECT id, process_name, date, focus_seconds, running_seconds
                 FROM daily_records ORDER BY date DESC"
            )
            .unwrap();

        stmt.query_map([], |row| {
            Ok(DailyRecord {
                id: row.get(0)?,
                process_name: row.get(1)?,
                date: row.get(2)?,
                focus_seconds: row.get(3)?,
                running_seconds: row.get(4)?,
            })
        })
        .unwrap()
        .filter_map(|r| r.ok())
        .collect()
    }

    /// 获取某进程最近 N 天的每日记录
    pub fn get_daily_records(&self, process_name: &str, days: i32) -> Vec<DailyRecord> {
        let mut stmt = self.conn
            .prepare(
                "SELECT id, process_name, date, focus_seconds, running_seconds
                 FROM daily_records
                 WHERE process_name = ?1
                   AND date >= date('now', ?2)
                 ORDER BY date ASC"
            )
            .unwrap();

        let offset = format!("-{} days", days);
        stmt.query_map(params![process_name, offset], |row| {
            Ok(DailyRecord {
                id: row.get(0)?,
                process_name: row.get(1)?,
                date: row.get(2)?,
                focus_seconds: row.get(3)?,
                running_seconds: row.get(4)?,
            })
        })
        .unwrap()
        .filter_map(|r| r.ok())
        .collect()
    }

    // ═══════════════════════════════════════════════════════════════
    // Group CRUD
    // ═══════════════════════════════════════════════════════════════

    pub fn get_all_groups(&self) -> Vec<Group> {
        let mut stmt = self.conn
            .prepare("SELECT id, name, color, icon, sort_order FROM groups ORDER BY sort_order")
            .unwrap();

        stmt.query_map([], |row| {
            Ok(Group {
                id: row.get(0)?,
                name: row.get(1)?,
                color: row.get(2)?,
                icon: row.get(3)?,
                sort_order: row.get(4)?,
            })
        })
        .unwrap()
        .filter_map(|r| r.ok())
        .collect()
    }

    pub fn create_group(&self, name: &str, color: &str, icon: &str) -> Result<Group, String> {
        let sort_order: i64 = self.conn
            .query_row("SELECT COALESCE(MAX(sort_order), -1) + 1 FROM groups", [], |row| row.get(0))
            .unwrap_or(0);

        self.conn
            .execute(
                "INSERT INTO groups (name, color, icon, sort_order) VALUES (?1, ?2, ?3, ?4)",
                params![name, color, icon, sort_order],
            )
            .map_err(|e| format!("Failed to create group: {}", e))?;

        let id = self.conn.last_insert_rowid();
        Ok(Group {
            id,
            name: name.to_string(),
            color: color.to_string(),
            icon: icon.to_string(),
            sort_order,
        })
    }

    pub fn update_group(&self, id: i64, name: &str, color: &str, icon: &str) -> Result<(), String> {
        self.conn
            .execute(
                "UPDATE groups SET name = ?1, color = ?2, icon = ?3 WHERE id = ?4",
                params![name, color, icon, id],
            )
            .map_err(|e| e.to_string())?;
        Ok(())
    }

    pub fn delete_group(&self, id: i64) -> Result<(), String> {
        // 将属于该分组的进程设为未分组
        self.conn
            .execute("UPDATE processes SET group_id = NULL WHERE group_id = ?1", params![id])
            .map_err(|e| e.to_string())?;
        self.conn
            .execute("DELETE FROM groups WHERE id = ?1", params![id])
            .map_err(|e| e.to_string())?;
        Ok(())
    }

    // ═══════════════════════════════════════════════════════════════
    // Settings
    // ═══════════════════════════════════════════════════════════════

    pub fn get_settings(&self) -> AppSettings {
        let get_val = |key: &str, default: &str| -> String {
            self.conn
                .query_row(
                    "SELECT value FROM settings WHERE key = ?1",
                    params![key],
                    |row| row.get(0),
                )
                .unwrap_or_else(|_| default.to_string())
        };

        AppSettings {
            tick_interval_ms: get_val("tick_interval_ms", "1000").parse().unwrap_or(1000),
            auto_start: get_val("auto_start", "false") == "true",
            minimize_to_tray: get_val("minimize_to_tray", "true") == "true",
            start_minimized: get_val("start_minimized", "false") == "true",
            theme_mode: match get_val("theme_mode", "system").as_str() {
                "light" => AppThemeMode::Light,
                "dark" => AppThemeMode::Dark,
                _ => AppThemeMode::System,
            },
            default_window_width: get_val("default_window_width", "800").parse().unwrap_or(800),
            default_window_height: get_val("default_window_height", "600").parse().unwrap_or(600),
        }
    }

    pub fn update_settings(&self, settings: &AppSettings) -> Result<(), String> {
        let pairs: Vec<(&str, String)> = vec![
            ("tick_interval_ms", settings.tick_interval_ms.to_string()),
            ("auto_start", settings.auto_start.to_string()),
            ("minimize_to_tray", settings.minimize_to_tray.to_string()),
            ("start_minimized", settings.start_minimized.to_string()),
            ("theme_mode", match settings.theme_mode {
                AppThemeMode::Light => "light".to_string(),
                AppThemeMode::Dark => "dark".to_string(),
                AppThemeMode::System => "system".to_string(),
            }),
            ("default_window_width", settings.default_window_width.to_string()),
            ("default_window_height", settings.default_window_height.to_string()),
        ];

        for (key, value) in pairs {
            self.conn
                .execute(
                    "INSERT INTO settings (key, value) VALUES (?1, ?2)
                     ON CONFLICT(key) DO UPDATE SET value = ?2",
                    params![key, value],
                )
                .map_err(|e| e.to_string())?;
        }

        Ok(())
    }
}
