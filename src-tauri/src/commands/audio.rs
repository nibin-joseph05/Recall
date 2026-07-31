use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AudioDevice {
    pub id: String,
    pub name: String,
    pub kind: String,
}

#[tauri::command]
pub fn get_audio_devices() -> Vec<AudioDevice> {
    vec![AudioDevice {
        id: "default".into(),
        name: "Default Microphone".into(),
        kind: "input".into(),
    }]
}

#[tauri::command]
pub fn start_capture(source: String) -> Result<(), String> {
    println!("[audio] start_capture called with source: {source}");
    Ok(())
}

#[tauri::command]
pub fn stop_capture() -> Result<(), String> {
    println!("[audio] stop_capture called");
    Ok(())
}
