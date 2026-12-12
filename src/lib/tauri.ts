// Typed wrappers around the Rust commands in src-tauri/src/lib.rs.
// Components import these functions instead of calling `invoke` directly,
// so every command name and its arguments live in one place.
import { invoke } from "@tauri-apps/api/core";

/** Clones `url` into `path`. Resolves to the cloned repo's working directory; rejects with the git error message. */
export function cloneRepository(url: string, path: string): Promise<string> {
  return invoke<string>("clone_repository", { url, path });
}
