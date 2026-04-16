// ═══════════════════════════════════════════════════════════════════
// TIME-MASTER — Database Schema & Initialization
// ═══════════════════════════════════════════════════════════════════

use rusqlite::Connection;

/// 初始化数据库 schema
pub fn init_db(conn: &Connection) {
    // 开启 WAL 模式提升并发性能
    conn.execute_batch("PRAGMA journal_mode=WAL;").unwrap();
    conn.execute_batch("PRAGMA busy_timeout=5000;").unwrap();
    conn.execute_batch("PRAGMA foreign_keys=ON;").unwrap();

    conn.execute_batch(SCHEMA_SQL).expect("Failed to initialize database schema");
}

const SCHEMA_SQL: &str = r#"
-- ═══════════════════════════════════════════════════════════════
-- 分组
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS groups (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    name              TEXT    NOT NULL,
    color             TEXT    NOT NULL DEFAULT '#7C3AED',
    icon              TEXT    NOT NULL DEFAULT '📁',
    sort_order        INTEGER NOT NULL DEFAULT 0
);

-- ═══════════════════════════════════════════════════════════════
-- 进程追踪记录
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS processes (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    process_name      TEXT    NOT NULL UNIQUE,
    display_name      TEXT,
    group_id          INTEGER,
    enable_running    INTEGER NOT NULL DEFAULT 0,
    focus_seconds     INTEGER NOT NULL DEFAULT 0,
    running_seconds   INTEGER NOT NULL DEFAULT 0,
    last_seen         TEXT,
    created_at        TEXT    NOT NULL,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE SET NULL
);

-- ═══════════════════════════════════════════════════════════════
-- 每日统计
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS daily_records (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    process_name      TEXT    NOT NULL,
    date              TEXT    NOT NULL,
    focus_seconds     INTEGER NOT NULL DEFAULT 0,
    running_seconds   INTEGER NOT NULL DEFAULT 0,
    UNIQUE(process_name, date)
);

-- ═══════════════════════════════════════════════════════════════
-- 应用设置 (KV 存储)
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS settings (
    key               TEXT    PRIMARY KEY,
    value             TEXT    NOT NULL
);

-- ── 默认设置 ──────────────────────────────────────────────────
INSERT OR IGNORE INTO settings (key, value) VALUES
    ('tick_interval_ms', '1000'),
    ('auto_start', 'false'),
    ('minimize_to_tray', 'true'),
    ('start_minimized', 'false'),
    ('theme_mode', 'system'),
    ('default_window_width', '800'),
    ('default_window_height', '600');

-- ── 索引 ──────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_daily_process_date
    ON daily_records(process_name, date);

CREATE INDEX IF NOT EXISTS idx_processes_group
    ON processes(group_id);
"#;
