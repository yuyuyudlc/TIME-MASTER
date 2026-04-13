// ═══════════════════════════════════════════════════════════════════
// TIME-MASTER — Focus Window Detection (Windows API)
// ═══════════════════════════════════════════════════════════════════

use sysinfo::{Pid, System};

/// 获取当前焦点窗口的进程名
///
/// 使用 Windows API:
///   GetForegroundWindow() → HWND → GetWindowThreadProcessId() → PID
///   → sysinfo::System::process(PID) → process.name()
///
/// 返回 Some("malie.exe") 或 None
pub fn get_focused_process_name(sys: &System) -> Option<String> {
    #[cfg(windows)]
    {
        use windows::Win32::UI::WindowsAndMessaging::{
            GetForegroundWindow, GetWindowThreadProcessId,
        };

        unsafe {
            let hwnd = GetForegroundWindow();
            if hwnd.is_invalid() {
                return None;
            }

            let mut pid: u32 = 0;
            GetWindowThreadProcessId(hwnd, Some(&mut pid));

            if pid == 0 {
                return None;
            }

            let sysinfo_pid = Pid::from(pid as usize);
            sys.process(sysinfo_pid)
                .map(|p| p.name().to_string_lossy().to_string())
        }
    }

    #[cfg(not(windows))]
    {
        // 非 Windows 平台 fallback
        let _ = sys;
        None
    }
}
