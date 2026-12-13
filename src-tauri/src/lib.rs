use git2::Repository;

#[tauri::command]
async fn clone_repository_from_remote(url: String, path: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let repo = Repository::clone(&url, &path).map_err(|e| e.to_string())?;
        let workdir = repo.workdir().unwrap_or_else(|| repo.path());
        Ok(workdir.display().to_string())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn add_existing_repository(path: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let repo = Repository::open(&path).map_err(|e| e.to_string())?;
        let workdir = repo.workdir().unwrap_or_else(|| repo.path());
        Ok(workdir.display().to_string())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[derive(serde::Serialize)]
struct FolderInfo {
    is_repository: bool,
    branch: Option<String>,
}

#[tauri::command]
fn inspect_folder(path: String) -> Result<FolderInfo, String> {
    if !std::path::Path::new(&path).is_dir() {
        return Err("No folder found at this path".into());
    }
    match git2::Repository::open(&path) {
        Ok(repo) => Ok(FolderInfo {
            is_repository: true,
            branch: repo
                .head()
                .ok()
                .and_then(|h| h.shorthand().ok().map(String::from)),
        }),
        Err(_) => Ok(FolderInfo {
            is_repository: false,
            branch: None,
        }),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            clone_repository_from_remote,
            add_existing_repository,
            inspect_folder
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
