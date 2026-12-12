use git2::Repository;

#[tauri::command]
async fn clone_repository(url: String, path: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let repo = Repository::clone(&url, &path).map_err(|e| e.to_string())?;
        let workdir = repo.workdir().unwrap_or_else(|| repo.path());
        Ok(workdir.display().to_string())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![clone_repository])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
