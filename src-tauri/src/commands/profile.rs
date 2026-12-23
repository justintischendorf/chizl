use crate::git::git;
use crate::models::Profile;

#[tauri::command]
pub async fn get_current_profile() -> Result<Profile, String> {
    tauri::async_runtime::spawn_blocking(|| {
        let dir = std::env::temp_dir();
        let read = |key: &str| git(&dir, &["config", "--global", key]).unwrap_or_default();
        Ok(Profile {
            name: read("user.name"),
            email: read("user.email"),
        })
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn switch_profile(name: String, email: String) -> Result<Profile, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = std::env::temp_dir();
        git(&dir, &["config", "--global", "user.name", &name])?;
        git(&dir, &["config", "--global", "user.email", &email])?;
        Ok(Profile { name, email })
    })
    .await
    .map_err(|e| e.to_string())?
}
