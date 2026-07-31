use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum PermissionStatus {
    Unknown,
    Granted,
    Denied,
    Restricted,
}

#[tauri::command]
pub fn check_microphone_permission() -> PermissionStatus {
    #[cfg(target_os = "windows")]
    {
        use std::process::Command;
        let output = Command::new("reg")
            .args([
                "query",
                r"HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore\microphone",
                "/v",
                "Value",
            ])
            .output();

        if let Ok(out) = output {
            let stdout = String::from_utf8_lossy(&out.stdout);
            if stdout.contains("Allow") {
                return PermissionStatus::Granted;
            } else if stdout.contains("Deny") {
                return PermissionStatus::Denied;
            }
        }
        PermissionStatus::Unknown
    }

    #[cfg(not(target_os = "windows"))]
    PermissionStatus::Granted
}

#[tauri::command]
pub fn request_microphone_permission() -> PermissionStatus {
    #[cfg(target_os = "windows")]
    {
        use std::process::Command;
        let _ = Command::new("cmd")
            .args(["/c", "start", "ms-settings:privacy-microphone"])
            .spawn();
    }
    check_microphone_permission()
}
