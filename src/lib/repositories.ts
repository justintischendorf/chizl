import { load } from "@tauri-apps/plugin-store";

export const STORE_FILE = "store.json";
export const REPOSITORIES_KEY = "repositories";

export function getStore() {
  return load(STORE_FILE, { autoSave: false });
}

export async function getRepositories(): Promise<string[]> {
  const store = await getStore();
  return (await store.get<string[]>(REPOSITORIES_KEY)) ?? [];
}

export async function addRepository(path: string): Promise<void> {
  const store = await getStore();
  const repositories = (await store.get<string[]>(REPOSITORIES_KEY)) ?? [];
  if (repositories.includes(path)) return;
  await store.set(REPOSITORIES_KEY, [...repositories, path]);
  await store.save();
}
