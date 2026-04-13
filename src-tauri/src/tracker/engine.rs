// ═══════════════════════════════════════════════════════════════════
// TIME-MASTER — Tracking Engine
// 每秒 tick：检测焦点窗口 + 扫描运行模式进程 → 累加到 DB
// ═══════════════════════════════════════════════════════════════════

use std::sync::Arc;
use tokio::sync::{watch, Mutex};
use tokio::time::{interval, Duration};
use sysinfo::{ProcessesToUpdate, System};

use crate::db::repository::Repository;
use crate::models::TrackingStatus;
use crate::tracker::focus::get_focused_process_name;
use crate::tracker::scanner::is_process_running;

pub struct TrackingEngine {
    /// 数据库操作
    repo: Arc<Mutex<Repository>>,
    /// 引擎状态（可被前端查询）
    status: Arc<Mutex<TrackingStatus>>,
    /// 停止信号发送端
    stop_tx: watch::Sender<bool>,
    /// 停止信号接收端
    stop_rx: Mutex<watch::Receiver<bool>>,
}

impl TrackingEngine {
    pub fn new(repo: Arc<Mutex<Repository>>) -> Self {
        let (stop_tx, stop_rx) = watch::channel(false);
        Self {
            repo,
            status: Arc::new(Mutex::new(TrackingStatus {
                is_running: false,
                current_focus: None,
                session_duration: 0,
            })),
            stop_tx,
            stop_rx: Mutex::new(stop_rx),
        }
    }

    /// 启动追踪（异步，在 tokio 任务中运行）
    pub async fn start(&self) {
        // 检查是否已经在运行
        {
            let s = self.status.lock().await;
            if s.is_running {
                return;
            }
        }

        // 重置停止信号
        let _ = self.stop_tx.send(false);

        // 标记为运行中
        {
            let mut s = self.status.lock().await;
            s.is_running = true;
            // s.session_duration = 0; // 移除这行，实现真正的“暂停”而不是“重置”
            s.current_focus = None;
        }

        // 获取 tick 间隔
        let tick_ms = {
            let r = self.repo.lock().await;
            r.get_settings().tick_interval_ms
        };

        let mut sys = System::new();
        let mut stop_rx = self.stop_rx.lock().await.clone();
        let mut ticker = interval(Duration::from_millis(tick_ms));

        log::info!("Tracking engine started (interval: {}ms)", tick_ms);

        loop {
            tokio::select! {
                _ = ticker.tick() => {
                    // 1. 刷新进程信息
                    sys.refresh_processes(ProcessesToUpdate::All, true);

                    // 2. 焦点模式追踪
                    let focused = get_focused_process_name(&sys);

                    // 更新状态
                    {
                        let mut s = self.status.lock().await;
                        s.current_focus = focused.clone();
                        s.session_duration += 1;
                    }

                    // 3. 数据库操作
                    let repo = self.repo.lock().await;

                    if let Some(ref focus_name) = focused {
                        if repo.is_process_tracked(focus_name) {
                            repo.add_focus_second(focus_name);
                        }
                    }

                    // 4. Running 模式追踪
                    let running_names = repo.get_running_mode_processes();
                    for proc_name in &running_names {
                        if is_process_running(&sys, proc_name) {
                            repo.add_running_second(proc_name);
                        }
                    }
                }
                _ = stop_rx.changed() => {
                    if *stop_rx.borrow() {
                        let mut s = self.status.lock().await;
                        s.is_running = false;
                        log::info!("Tracking engine stopped");
                        break;
                    }
                }
            }
        }
    }

    /// 停止追踪
    pub fn stop(&self) {
        let _ = self.stop_tx.send(true);
    }

    /// 获取当前状态
    pub async fn get_status(&self) -> TrackingStatus {
        self.status.lock().await.clone()
    }
}
