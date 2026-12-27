mod commands;
mod git;
mod models;

use commands::{branch, profile, repository};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![
            repository::clone_repository_from_remote,
            repository::add_existing_repository,
            repository::initialize_new_repository,
            repository::fetch_origin,
            repository::check_remote,
            repository::publish_repository,
            repository::get_logo,
            branch::get_repository_branches,
            branch::switch_current_branch,
            branch::create_new_branch,
            branch::get_current_branch,
            branch::publish_branch,
            branch::commit_changes,
            branch::get_changed_files,
            branch::pull_changes,
            branch::push_changes,
            branch::switch_branch_bring_changes,
            branch::switch_branch_leave_changes,
            branch::stash_changes,
            branch::get_stash,
            branch::restore_stash,
            branch::discard_changes,
            branch::discard_stash,
            branch::rename_branch,
            branch::delete_branch,
            branch::get_file_diff,
            profile::get_current_profile,
            profile::switch_profile,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
