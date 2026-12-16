use std::path::Path;

use crate::git::git;

#[derive(serde::Serialize)]
pub struct FolderInfo {
    is_repository: bool,
    branch: Option<String>,
}

#[tauri::command]
pub fn inspect_folder(path: String) -> Result<FolderInfo, String> {
    let dir = Path::new(&path);
    if !dir.is_dir() {
        return Err("No folder found at this path".into());
    }
    if git(dir, &["rev-parse", "--is-inside-work-tree"]).is_err() {
        return Ok(FolderInfo {
            is_repository: false,
            branch: None,
        });
    }
    let branch = git(dir, &["branch", "--show-current"])
        .ok()
        .filter(|b| !b.is_empty());
    Ok(FolderInfo {
        is_repository: true,
        branch,
    })
}
