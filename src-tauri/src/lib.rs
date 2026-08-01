mod commands;

use commands::audio::{get_audio_devices, start_capture, stop_capture, CaptureState};
use commands::config::get_app_version;
use commands::log::log_to_terminal;
use commands::permissions::{check_microphone_permission, request_microphone_permission};
use commands::window::{
    set_always_on_top, set_click_through, set_window_opacity, toggle_window_visibility,
};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(CaptureState::default())
        .invoke_handler(tauri::generate_handler![
            get_audio_devices,
            start_capture,
            stop_capture,
            check_microphone_permission,
            request_microphone_permission,
            set_always_on_top,
            set_window_opacity,
            toggle_window_visibility,
            set_click_through,
            get_app_version,
            log_to_terminal,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
