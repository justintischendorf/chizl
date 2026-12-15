mod commands;
mod git;
mod templates;

use commands::{folder, repository};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            repository::clone_repository_from_remote,
            repository::add_existing_repository,
            repository::initialize_new_repository,
            folder::inspect_folder,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
