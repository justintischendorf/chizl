mod commands;
mod git;
mod templates;

use commands::{branch, folder, repository};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            folder::inspect_folder,
            repository::clone_repository_from_remote,
            repository::add_existing_repository,
            repository::initialize_new_repository,
            repository::fetch_origin,
            repository::check_remote,
            branch::get_repository_branches,
            branch::switch_current_branch,
            branch::create_new_branch,
            branch::get_current_branch,
            branch::publish_branch,
            branch::commit_changes,
            branch::get_changed_files,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
