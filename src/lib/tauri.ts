import { invoke } from "@tauri-apps/api/core";

export function cloneRepositoryFromRemote(
  url: string,
  path: string,
): Promise<string> {
  return invoke<string>("clone_repository_from_remote", { url, path });
}

export function addExistingRepository(path: string): Promise<string> {
  return invoke<string>("add_existing_repository", { path });
}
