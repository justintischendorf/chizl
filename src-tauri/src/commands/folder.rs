use git2::Repository;
use std::path::Path;

#[derive(serde::Serialize)]
pub struct FolderInfo {
    is_repository: bool,
    branch: Option<String>,
}

#[tauri::command]
pub fn inspect_folder(path: String) -> Result<FolderInfo, String> {
    if !Path::new(&path).is_dir() {
        return Err("No folder found at this path".into());
    }
    match Repository::open(&path) {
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
