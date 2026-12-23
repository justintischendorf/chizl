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
