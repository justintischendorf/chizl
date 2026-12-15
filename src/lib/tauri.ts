import { invoke } from "@tauri-apps/api/core";

import { normalizePath } from "./repositories";

export type GitIgnoreOption =
  | "none"
  | "node"
  | "python"
  | "java"
  | "csharp"
  | "c"
  | "cpp"
  | "go"
  | "rust"
  | "swift"
  | "ruby";

export type LicenseOption = "none" | "mit" | "gpl" | "apache";

export function cloneRepositoryFromRemote(
  url: string,
  path: string,
): Promise<string> {
  return invoke<string>("clone_repository_from_remote", { url, path });
}

export function addExistingRepository(path: string): Promise<string> {
  return invoke<string>("add_existing_repository", { path });
}

export function initializeNewRepository(
  path: string,
  name: string,
  gitignore: GitIgnoreOption,
  license: LicenseOption,
  withReadme: boolean,
): Promise<string> {
  return invoke<string>("initialize_new_repository", {
    path: `${normalizePath(path)}/${name}`,
    gitignore,
    license,
    withReadme,
  });
}
