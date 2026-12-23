import { load } from "@tauri-apps/plugin-store";

export const STORE_FILE = "store.json";
export const PROFILES_KEY = "profiles";

export type ProfileProps = {
  name: string;
  email: string;
};

export function getStore() {
  return load(STORE_FILE, { autoSave: false });
}

export async function getProfiles(): Promise<ProfileProps[]> {
  const store = await getStore();
  return (await store.get<ProfileProps[]>(PROFILES_KEY)) ?? [];
}

export async function addProfile({ name, email }: ProfileProps): Promise<void> {
  const profile = { name: name.trim(), email: email.trim() };
  const store = await getStore();
  const profiles = await getProfiles();
  if (
    profiles.some(
      (existing) =>
        existing.name.trim().toLowerCase() === profile.name.toLowerCase() &&
        existing.email.trim().toLowerCase() === profile.email.toLowerCase(),
    )
  ) {
    throw new Error(
      `Profile ${profile.name} with ${profile.email} already exists`,
    );
  }
  await store.set(PROFILES_KEY, [...profiles, profile]);
  await store.save();
}

export async function deleteProfile(profile: ProfileProps): Promise<void> {
  const store = await getStore();
  const profiles = await getProfiles();
  await store.set(
    PROFILES_KEY,
    profiles.filter(
      (existing) =>
        existing.name !== profile.name || existing.email !== profile.email,
    ),
  );
  await store.save();
}
