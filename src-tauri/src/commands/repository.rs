use crate::git::git;
use crate::models::{GitIgnoreOption, LicenseOption};
use chrono::Datelike;
use rust_search::Search;
use std::path::Path;

fn absolute_dir(path: &str) -> Result<&Path, String> {
    let dir = Path::new(path);
    if !dir.is_absolute() {
        return Err(format!("\"{path}\" is not an absolute path"));
    }
    Ok(dir)
}

#[tauri::command]
pub async fn clone_repository_from_remote(url: String, path: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = absolute_dir(&path)?;
        std::fs::create_dir_all(dir).map_err(|e| e.to_string())?;
        git(dir, &["clone", "--", &url, "."])?;
        Ok(path)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn add_existing_repository(path: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = absolute_dir(&path)?;
        if !dir.is_dir() {
            return Err("No folder found at this path".into());
        }
        git(dir, &["rev-parse", "--show-toplevel"])
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn initialize_new_repository(
    path: String,
    gitignore: GitIgnoreOption,
    license: LicenseOption,
    with_readme: bool,
) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = absolute_dir(&path)?;
        match std::fs::read_dir(dir) {
            Ok(mut entries) => {
                if entries.next().is_some() {
                    return Err(format!("\"{path}\" already exists and is not empty"));
                }
            }
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
            Err(e) => return Err(e.to_string()),
        }

        let create = || -> Result<(), String> {
            std::fs::create_dir_all(dir).map_err(|e| e.to_string())?;
            git(dir, &["init"])?;
            let gitignore = match gitignore {
                GitIgnoreOption::None => "",
                GitIgnoreOption::Node => include_str!("../../templates/gitignore/node/gitignore"),
                GitIgnoreOption::Python => {
                    include_str!("../../templates/gitignore/python/gitignore")
                }
                GitIgnoreOption::Java => include_str!("../../templates/gitignore/java/gitignore"),
                GitIgnoreOption::Csharp => {
                    include_str!("../../templates/gitignore/csharp/gitignore")
                }
                GitIgnoreOption::C => include_str!("../../templates/gitignore/c/gitignore"),
                GitIgnoreOption::Cpp => include_str!("../../templates/gitignore/cpp/gitignore"),
                GitIgnoreOption::Go => include_str!("../../templates/gitignore/go/gitignore"),
                GitIgnoreOption::Rust => include_str!("../../templates/gitignore/rust/gitignore"),
                GitIgnoreOption::Swift => include_str!("../../templates/gitignore/swift/gitignore"),
                GitIgnoreOption::Ruby => include_str!("../../templates/gitignore/ruby/gitignore"),
            };

            let name = git(dir, &["config", "user.name"]).unwrap_or_default();
            let year = chrono::Local::now().year().to_string();

            let license = match license {
                LicenseOption::None => "",
                LicenseOption::Mit => include_str!("../../templates/license/mit/LICENSE"),
                LicenseOption::Apache => include_str!("../../templates/license/apache/LICENSE"),
                LicenseOption::Gpl => include_str!("../../templates/license/gpl/LICENSE"),
            }
            .replace("[year]", &year)
            .replace("[fullname]", &name);

            let readme = if with_readme {
                let name = dir.file_name().unwrap_or_default().to_string_lossy();
                format!("# {name}\n")
            } else {
                String::new()
            };

            for (file, content) in [
                (".gitignore", gitignore),
                ("LICENSE", license.as_str()),
                ("README.md", readme.as_str()),
            ] {
                if !content.is_empty() {
                    std::fs::write(dir.join(file), content).map_err(|e| e.to_string())?;
                }
            }

            git(dir, &["add", "-A"])?;
            git(dir, &["commit", "--allow-empty", "-m", "Initial commit"])?;
            Ok(())
        };

        create().inspect_err(|_| {
            let _ = std::fs::remove_dir_all(dir);
        })?;
        Ok(path)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn fetch_origin(path: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = absolute_dir(&path)?;
        if !dir.is_dir() {
            return Err("No folder found at this path".into());
        }
        git(dir, &["fetch", "--prune", "origin"])
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn check_remote(path: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = absolute_dir(&path)?;
        if !dir.is_dir() {
            return Err("No folder found at this path".into());
        }
        git(dir, &["remote"])
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn publish_repository(path: String, remote_url: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = absolute_dir(&path)?;
        if !dir.is_dir() {
            return Err("No folder found at this path".into());
        }
        git(dir, &["remote", "add", "origin", &remote_url])
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn get_logo(path: String) -> String {
    const CANDIDATES: [&str; 9] = [
        "favicon",
        "app-icon",
        "logo",
        "icon",
        "apple-touch-icon",
        "apple-icon",
        "appicon",
        "app_icon",
        "AppIcon",
    ];
    let mut res = String::from("");

    for candidate in CANDIDATES {
        if let Some(found) = Search::in_dir(&path)
            .name_exact(candidate)
            .extensions(["svg", "png", "ico"])
            .exclude_dirs(["node_modules", "lock", "target", "dist", "build", ".git"])
            .build()
            .next()
        {
            res = found;
        }
    }

    res
}
