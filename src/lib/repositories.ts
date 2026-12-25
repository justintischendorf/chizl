import { load } from "@tauri-apps/plugin-store";

export const STORE_FILE = "store.json";
export const REPOSITORIES_KEY = "repositories";
import { openPath } from "@tauri-apps/plugin-opener";

export type RepositoryProps = {
  path: string;
  name: string;
};

export function normalizePath(path: string): string {
  return path.replace(/\\/g, "/").replace(/\/+$/, "");
}

export function isAbsolutePath(path: string): boolean {
  return /^(\/|[a-zA-Z]:[\\/]|\\\\)/.test(path.trim());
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
  path,
  name,
}: RepositoryProps): Promise<void> {
  const store = await getStore();
  const repositories = await getRepositories();
  const normalized = normalizePath(path);
  if (repositories.some((repo) => normalizePath(repo.path) === normalized))
    return;
  await store.set(REPOSITORIES_KEY, [
    ...repositories,
    { path: normalized, name },
  ]);
  await store.save();
}

export async function removeRepository(path: string): Promise<void> {
  const store = await getStore();
  const repositories = await getRepositories();
  const normalized = normalizePath(path);
  await store.set(
    REPOSITORIES_KEY,
    repositories.filter((repo) => normalizePath(repo.path) !== normalized),
  );
  await store.save();
}

const isMac = navigator.userAgent.includes("Mac");

export async function openInEditor(path: string): Promise<void> {
  await openPath(path, isMac ? "Visual Studio Code" : "code");
}

export async function saveRepositoryOrder(
  repositories: RepositoryProps[],
): Promise<void> {
  const store = await getStore();
  await store.set(REPOSITORIES_KEY, repositories);
  await store.save();
}
