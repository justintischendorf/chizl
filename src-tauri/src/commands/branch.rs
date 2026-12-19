use crate::git::{git, git_raw};
use std::path::Path;

#[derive(serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Branch {
    name: String,
    upstream: Option<String>,
    ahead: u32,
    behind: u32,
}

#[derive(serde::Serialize, serde::Deserialize)]
pub struct ChangedFile {
    path: String,
    status: String,
}

fn parse_track(track: &str) -> (u32, u32) {
    let mut ahead = 0;
    let mut behind = 0;
    for part in track.split(", ") {
        if let Some(n) = part.strip_prefix("ahead ") {
            ahead = n.parse().unwrap_or(0);
        } else if let Some(n) = part.strip_prefix("behind ") {
            behind = n.parse().unwrap_or(0);
        }
    }
    (ahead, behind)
}

#[tauri::command]
pub async fn get_repository_branches(path: String) -> Result<Vec<String>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let locals = git(
            dir,
            &["for-each-ref", "--format=%(refname:lstrip=2)", "refs/heads"],
        )?;
        let remotes = git(
            dir,
            &[
                "for-each-ref",
                "--format=%(refname:lstrip=3)",
                "refs/remotes",
            ],
        )?;

        let mut names: Vec<String> = locals
            .lines()
            .chain(remotes.lines())
            .filter(|name| !name.is_empty() && *name != "HEAD")
            .map(str::to_string)
            .collect();
        names.sort();
        names.dedup();

        Ok(names)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn switch_current_branch(path: String, branch: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        git(dir, &["switch", &branch])
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn create_new_branch(path: String, name: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        git(dir, &["checkout", "-b", &name])
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn get_current_branch(path: String) -> Result<Option<Branch>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let name = git(dir, &["branch", "--show-current"])?;
        if name.is_empty() {
            return Ok(None);
        }

        let out = git(
            dir,
            &[
                "for-each-ref",
                "--format=%(upstream:short)\t%(upstream:track,nobracket)",
                &format!("refs/heads/{name}"),
            ],
        )?;
        let mut fields = out.splitn(2, '\t');
        let upstream = fields.next().unwrap_or("");
        let track = fields.next().unwrap_or("");
        let (ahead, behind) = parse_track(track);

        Ok(Some(Branch {
            name,
            upstream: (!upstream.is_empty() && track != "gone").then(|| upstream.to_string()),
            ahead,
            behind,
        }))
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn publish_branch(path: String, branch: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        git(dir, &["push", "-u", "origin", &branch])
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn commit_changes(
    path: String,
    to_be_committed: Vec<ChangedFile>,
    title: String,
    description: String,
) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let mut args = vec![
            "--literal-pathspecs",
            "commit",
            "-m",
            &title,
            "-m",
            &description,
            "--only",
            "--",
        ];

        for file in &to_be_committed {
            if file.status == "??" {
                git(dir, &["--literal-pathspecs", "add", "--", &file.path])?;
            }
            args.push(&file.path);
        }

        git(dir, &args)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn get_changed_files(path: String) -> Result<Vec<ChangedFile>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let out = git_raw(
            dir,
            &["status", "--porcelain", "-z", "-uall", "--no-renames"],
        )?;

        Ok(out
            .split('\0')
            .filter(|entry| !entry.is_empty())
            .map(|entry| ChangedFile {
                status: entry[..2].trim().to_string(),
                path: entry[3..].to_string(),
            })
            .collect())
    })
    .await
    .map_err(|e| e.to_string())?
}
