use tauri::{AppHandle, Manager};

#[tauri::command]
pub fn set_always_on_top(app: AppHandle, value: bool) -> Result<(), String> {
    let window = app
        .get_webview_window("main")
        .ok_or("Window 'main' not found")?;
    window
        .set_always_on_top(value)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn set_window_opacity(app: AppHandle, value: f64) -> Result<(), String> {
    let window = app
        .get_webview_window("main")
        .ok_or("Window 'main' not found")?;
    let _ = window;
    let _ = value;
    Ok(())
}

#[tauri::command]
pub fn toggle_window_visibility(app: AppHandle) -> Result<(), String> {
    let window = app
        .get_webview_window("main")
        .ok_or("Window 'main' not found")?;
    if window.is_visible().map_err(|e| e.to_string())? {
        window.hide().map_err(|e| e.to_string())
    } else {
        window.show().map_err(|e| e.to_string())
    }
}

#[tauri::command]
pub fn set_click_through(app: AppHandle, value: bool) -> Result<(), String> {
    let window = app
        .get_webview_window("main")
        .ok_or("Window 'main' not found")?;
    window
        .set_ignore_cursor_events(value)
        .map_err(|e| e.to_string())
}
