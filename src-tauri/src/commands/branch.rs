use crate::git::git;
use std::path::Path;

#[derive(serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Branch {
    name: String,
    is_local: bool,
    is_current: bool,
}

#[tauri::command]
pub async fn get_repository_branches(path: String) -> Result<Vec<Branch>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let out = git(
            dir,
            &[
                "for-each-ref",
                "--format=%(HEAD)%(refname)",
                "refs/heads",
                "refs/remotes",
            ],
        )?;

        let mut branches = Vec::new();
        for line in out.lines() {
            let (marker, refname) = line.split_at(1);
            if let Some(name) = refname.strip_prefix("refs/heads/") {
                branches.push(Branch {
                    name: name.to_string(),
                    is_local: true,
                    is_current: marker == "*",
                });
            } else if let Some(name) = refname.strip_prefix("refs/remotes/") {
                if !name.ends_with("/HEAD") {
                    branches.push(Branch {
                        name: name.to_string(),
                        is_local: false,
                        is_current: false,
                    });
                }
            }
        }

        Ok(branches)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn switch_current_branch(path: String, branch: Branch) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        if branch.is_local {
            git(dir, &["switch", &branch.name])
        } else {
            // "origin/develop" -> creates a local "develop" that tracks it.
            git(dir, &["switch", "--track", &branch.name])
        }
    })
    .await
    .map_err(|e| e.to_string())?
}
