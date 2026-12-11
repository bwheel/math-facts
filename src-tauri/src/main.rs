// Math Facts Adventures desktop app: a native window around the web build in
// ../dist. Only Tauri's setup and the window-state plugin live here; the game
// is all in the JavaScript (see src/platform/ for the desktop-only parts).
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{LogicalPosition, LogicalSize, Manager};
use tauri_plugin_window_state::{StateFlags, DEFAULT_FILENAME};

/// The window's size the first time: 1280 × 800, or 90% of the screen if that is smaller.
const FIRST_SIZE: (f64, f64) = (1280.0, 800.0);
const MIN_SIZE: (f64, f64) = (960.0, 640.0);

fn main() {
    tauri::Builder::default()
        // Remembers size, position, maximized and fullscreen between launches.
        // A saved position that is no longer on any screen is not restored, so
        // the window opens centered (see "center" in tauri.conf.json).
        .plugin(
            tauri_plugin_window_state::Builder::default()
                .with_state_flags(StateFlags::SIZE | StateFlags::POSITION | StateFlags::MAXIMIZED | StateFlags::FULLSCREEN)
                .build(),
        )
        .setup(|app| {
            let first_launch = app
                .path()
                .app_config_dir()
                .map(|dir| !dir.join(DEFAULT_FILENAME).exists())
                .unwrap_or(true);
            if first_launch {
                if let Some(window) = app.get_webview_window("main") {
                    if let Ok(Some(monitor)) = window.primary_monitor() {
                        // Centered on the main screen.
                        let scale = monitor.scale_factor();
                        let screen = monitor.size().to_logical::<f64>(scale);
                        let origin = monitor.position().to_logical::<f64>(scale);
                        let width = FIRST_SIZE.0.min(screen.width * 0.9).max(MIN_SIZE.0);
                        let height = FIRST_SIZE.1.min(screen.height * 0.9).max(MIN_SIZE.1);
                        let _ = window.set_size(LogicalSize::new(width, height));
                        let x = origin.x + ((screen.width - width) / 2.0).max(0.0);
                        let y = origin.y + ((screen.height - height) / 2.0).max(0.0);
                        let _ = window.set_position(LogicalPosition::new(x, y));
                    } else {
                        let _ = window.center();
                    }
                }
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Math Facts Adventures");
}
