// ═══════════════════════════════════════════════════════════════════
// TIME-MASTER — Running Process Scanner (sysinfo)
// ═══════════════════════════════════════════════════════════════════

use std::collections::HashMap;
use sysinfo::System;

use crate::models::RunningProcess;

/// 系统 / 基础进程黑名单，不应出现在选择列表中
const BLACKLIST: &[&str] = &[
    "System", "Idle", "Registry", "smss.exe", "csrss.exe",
    "wininit.exe", "services.exe", "lsass.exe", "svchost.exe",
    "fontdrvhost.exe", "dwm.exe", "Memory Compression",
    "System Idle Process", "conhost.exe", "RuntimeBroker.exe",
    "WmiPrvSE.exe", "dllhost.exe", "sihost.exe", "taskhostw.exe",
    "ctfmon.exe", "SearchHost.exe", "StartMenuExperienceHost.exe",
    "ShellExperienceHost.exe", "TextInputHost.exe",
    "SecurityHealthSystray.exe", "SecurityHealthService.exe",
    "spoolsv.exe", "audiodg.exe",
];

/// 获取当前所有运行中的进程列表（去重、过滤系统进程）
pub fn list_running_processes(
    sys: &System,
    tracked_names: &[String],
) -> Vec<RunningProcess> {
    let mut seen = HashMap::<String, RunningProcess>::new();

    for (pid, process) in sys.processes() {
        let name = process.name().to_string_lossy().to_string();

        // 跳过空名和黑名单
        if name.is_empty() || BLACKLIST.iter().any(|b| b.eq_ignore_ascii_case(&name)) {
            continue;
        }

        let entry = seen.entry(name.clone()).or_insert_with(|| RunningProcess {
            name: name.clone(),
            pid: pid.as_u32(),
            memory_mb: 0.0,
            already_tracked: tracked_names.iter().any(|t| t.eq_ignore_ascii_case(&name)),
        });

        // 累加内存（同名多进程，如多个 chrome.exe）
        entry.memory_mb += process.memory() as f64 / 1024.0 / 1024.0;
    }

    // 保留 1 位小数
    for proc in seen.values_mut() {
        proc.memory_mb = (proc.memory_mb * 10.0).round() / 10.0;
    }

    let mut list: Vec<RunningProcess> = seen.into_values().collect();
    list.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    list
}

/// 检查指定进程名是否正在运行
pub fn is_process_running(sys: &System, name: &str) -> bool {
    sys.processes().values().any(|p| {
        p.name().to_string_lossy().eq_ignore_ascii_case(name)
    })
}
