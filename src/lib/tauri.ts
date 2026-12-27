import { invoke } from "@tauri-apps/api/core";

import { ProfileProps } from "./profiles";
import { normalizePath } from "./repositories";

// -------------------------------------------------------------------> Types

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

export type Branch = {
  name: string;
  upstream: string | null;
  ahead: number;
  behind: number;
};

export type ChangedFile = { path: string; status: string };

export type StashedFile = { path: string; status: string };

export type DiffLineStatus = "default" | "added" | "deleted" | "modified";

export type FileDiff = {
  content: string;
  statuses: DiffLineStatus[];
};

// -------------------------------------------------------------------> Repositories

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

export function fetchOrigin(path: string): Promise<string> {
  return invoke<string>("fetch_origin", { path });
}

export function checkRemote(path: string): Promise<string> {
  return invoke<string>("check_remote", { path });
}

export function publishRepository(
  path: string,
  remoteUrl: string,
): Promise<string> {
  return invoke<string>("publish_repository", { path, remoteUrl });
}

export function getLogo(path: string): Promise<string> {
  return invoke<string>("get_logo", { path });
}

// -------------------------------------------------------------------> Branches

export function getRepositoryBranches(path: string): Promise<string[]> {
  return invoke<string[]>("get_repository_branches", { path });
}

export function switchCurrentBranch(
  path: string,
  branch: string,
): Promise<string> {
  return invoke("switch_current_branch", { path, branch });
}

export function createNewBranch(
  path: string,
  name: string,
  base: string,
): Promise<string> {
  return invoke("create_new_branch", { path, name, base });
}

export function getCurrentBranch(path: string): Promise<Branch | null> {
  return invoke<Branch | null>("get_current_branch", { path });
}

export function publishBranch(path: string, branch: string): Promise<string> {
  return invoke<string>("publish_branch", { path, branch });
}

export function commitChanges(
  path: string,
  toBeCommitted: ChangedFile[],
  title: string,
  description?: string,
): Promise<string> {
  return invoke<string>("commit_changes", {
    path,
    toBeCommitted,
    title,
    description,
  });
}

export function getChangedFiles(path: string): Promise<ChangedFile[]> {
  return invoke<ChangedFile[]>("get_changed_files", { path });
}

export function pullChanges(path: string): Promise<string> {
  return invoke<string>("pull_changes", { path });
}

export function pushChanges(path: string, branch: string): Promise<string> {
  return invoke<string>("push_changes", { path, branch });
}

export function switchBranchBringChanges(
  path: string,
  branch: string,
): Promise<string> {
  return invoke<string>("switch_branch_bring_changes", { path, branch });
}

export function switchBranchLeaveChanges(
  path: string,
  branch: string,
): Promise<string> {
  return invoke<string>("switch_branch_leave_changes", { path, branch });
}

export function stashChanges(path: string): Promise<string> {
  return invoke<string>("stash_changes", { path });
}

export function restoreStash(path: string, branch: string): Promise<string> {
  return invoke<string>("restore_stash", { path, branch });
}

export function getStash(path: string, branch: string): Promise<StashedFile[]> {
  return invoke<StashedFile[]>("get_stash", { path, branch });
}

export function discardChanges(path: string): Promise<string> {
  return invoke<string>("discard_changes", { path });
}

export function discardStash(path: string, branch: string): Promise<string> {
  return invoke<string>("discard_stash", { path, branch });
}

export function renameBranch(
  path: string,
  branch: string,
  name: string,
): Promise<string> {
  return invoke<string>("rename_branch", { path, branch, name });
}

export function deleteBranch(
  path: string,
  branch: string,
  onRemote: boolean,
): Promise<string> {
  return invoke<string>("delete_branch", { path, branch, onRemote });
}

export function getFileDiff(
  path: string,
  file: string,
  branch: string,
  stashed: boolean,
): Promise<FileDiff> {
  return invoke<FileDiff>("get_file_diff", { path, file, branch, stashed });
}

// -------------------------------------------------------------------> Profiles

export function getCurrentProfile(): Promise<ProfileProps> {
  return invoke<ProfileProps>("get_current_profile");
}

export function switchProfile(
  name: string,
  email: string,
): Promise<ProfileProps> {
  return invoke<ProfileProps>("switch_profile", { name, email });
}
