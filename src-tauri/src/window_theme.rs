use tauri::{Theme, WebviewWindow};

use crate::models::AppThemeMode;

pub fn apply_window_theme(window: &WebviewWindow, mode: &AppThemeMode) -> Result<(), String> {
    let tauri_theme = match mode {
        AppThemeMode::Light => Some(Theme::Light),
        AppThemeMode::Dark => Some(Theme::Dark),
        AppThemeMode::System => None,
    };

    window.set_theme(tauri_theme).map_err(|e| e.to_string())?;

    #[cfg(windows)]
    {
        apply_windows_frame_theme(window, mode)?;
    }

    Ok(())
}

#[cfg(windows)]
fn apply_windows_frame_theme(window: &WebviewWindow, mode: &AppThemeMode) -> Result<(), String> {
    use windows::Win32::Graphics::Dwm::{
        DWMWA_BORDER_COLOR, DWMWA_CAPTION_COLOR, DWMWA_TEXT_COLOR,
    };

    let raw_hwnd = window.hwnd().map_err(|e| e.to_string())?.0;
    let hwnd = windows::Win32::Foundation::HWND(raw_hwnd);
    let effective_theme = match mode {
        AppThemeMode::Light => Theme::Light,
        AppThemeMode::Dark => Theme::Dark,
        AppThemeMode::System => window.theme().unwrap_or(Theme::Light),
    };

    let (border_color, caption_color, text_color) = match effective_theme {
        Theme::Dark => (rgb(74, 108, 255), rgb(11, 17, 30), rgb(232, 238, 255)),
        _ => (rgb(37, 99, 235), rgb(243, 247, 255), rgb(23, 32, 51)),
    };

    unsafe {
        set_dwm_color(hwnd, DWMWA_BORDER_COLOR, border_color)?;
        set_dwm_color(hwnd, DWMWA_CAPTION_COLOR, caption_color)?;
        set_dwm_color(hwnd, DWMWA_TEXT_COLOR, text_color)?;
    }

    Ok(())
}

#[cfg(windows)]
unsafe fn set_dwm_color(
    hwnd: windows::Win32::Foundation::HWND,
    attr: windows::Win32::Graphics::Dwm::DWMWINDOWATTRIBUTE,
    color: u32,
) -> Result<(), String> {
    use windows::Win32::Graphics::Dwm::DwmSetWindowAttribute;

    DwmSetWindowAttribute(
        hwnd,
        attr,
        &color as *const u32 as *const _,
        std::mem::size_of::<u32>() as u32,
    )
    .map_err(|e| e.to_string())
}

#[cfg(windows)]
const fn rgb(r: u8, g: u8, b: u8) -> u32 {
    (r as u32) | ((g as u32) << 8) | ((b as u32) << 16)
}
