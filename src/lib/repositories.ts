import { load } from "@tauri-apps/plugin-store";

export const STORE_FILE = "store.json";
export const REPOSITORIES_KEY = "repositories";

export type RepositoryProps = {
  repoPath: string;
  repoName: string;
};

export function normalizePath(path: string): string {
  return path.replace(/\\/g, "/").replace(/\/+$/, "");
}

export function getBaseName(path: string): string {
  return normalizePath(path).split("/").at(-1) ?? "";
}

export function getStore() {
  return load(STORE_FILE, { autoSave: false });
}

export async function getRepositories(): Promise<RepositoryProps[]> {
  const store = await getStore();
  return (await store.get<RepositoryProps[]>(REPOSITORIES_KEY)) ?? [];
}

export async function addRepository({
  repoPath,
  repoName,
}: RepositoryProps): Promise<void> {
  const store = await getStore();
  const repositories = await getRepositories();
  const normalized = normalizePath(repoPath);
  if (repositories.some((repo) => normalizePath(repo.repoPath) === normalized))
    return;
  await store.set(REPOSITORIES_KEY, [
    ...repositories,
    { repoPath: normalized, repoName },
  ]);
  await store.save();
}
