
#[tauri::command]
pub fn log_to_terminal(category: String, source: Option<String>, message: String) {
    let (cat_color, cat_bg) = match category.as_str() {
        "AUDIO"         => ("\x1b[96m", "\x1b[48;5;17m"),   
        "TRANSCRIPTION" => ("\x1b[95m", "\x1b[48;5;53m"),   
        "AI"            => ("\x1b[92m", "\x1b[48;5;22m"),   
        "SYSTEM"        => ("\x1b[94m", "\x1b[48;5;17m"),   
        "WINDOW"        => ("\x1b[93m", "\x1b[48;5;52m"),   
        "ERROR"         => ("\x1b[91m", "\x1b[48;5;52m"),   
        _               => ("\x1b[37m", ""),
    };

    let reset = "\x1b[0m";
    let dim   = "\x1b[2m";
    let bold  = "\x1b[1m";

    
    let now = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default();
    let total_secs = now.as_secs();
    let ms = now.subsec_millis();
    let h = (total_secs / 3600) % 24;
    let m = (total_secs / 60) % 60;
    let s = total_secs % 60;
    let ts = format!("{h:02}:{m:02}:{s:02}.{ms:03}");

    let source_part = match &source {
        Some(src) if !src.is_empty() => {
            let src_color = match src.as_str() {
                "You"     => "\x1b[34m",   
                "Meeting" => "\x1b[35m",   
                _         => "\x1b[90m",   
            };
            format!(" {src_color}[{src}]{reset}", src_color = src_color, src = src, reset = reset)
        }
        _ => String::new(),
    };

    println!(
        "{dim}{ts}{reset} {bold}{cat_color}[{cat}]{reset}{src} {message}",
        dim     = dim,
        ts      = ts,
        reset   = reset,
        bold    = bold,
        cat_color = cat_color,
        cat     = category,
        src     = source_part,
        message = message,
    );
    let _ = cat_bg; 
}
