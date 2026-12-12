// Typed wrappers around the Rust commands in src-tauri/src/lib.rs.
// Components import these functions instead of calling `invoke` directly,
// so every command name and its arguments live in one place.
import { invoke } from "@tauri-apps/api/core";

export function greet(name: string): Promise<string> {
  return invoke<string>("greet", { name });
}
