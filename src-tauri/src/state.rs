// ═══════════════════════════════════════════════════════════════════
// TIME-MASTER — Application State (Tauri managed state)
// ═══════════════════════════════════════════════════════════════════

use std::sync::Arc;
use tokio::sync::Mutex;

use crate::db::repository::Repository;
use crate::tracker::engine::TrackingEngine;

/// Tauri 全局 managed state
pub struct AppState {
    /// 数据库操作
    pub repo: Arc<Mutex<Repository>>,
    /// 追踪引擎
    pub engine: Arc<TrackingEngine>,
}
