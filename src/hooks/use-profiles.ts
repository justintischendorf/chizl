import { useQuery } from "@tanstack/react-query";

import { addProfile, getProfiles } from "../lib/profiles";
import { getCurrentProfile } from "../lib/tauri";

export const profilesQueryKey = ["profiles"];

export const profilesQueryFn = async () => {
  const current = await getCurrentProfile();
  if (current.name && current.email) {
    const profiles = await getProfiles();
    const exists = profiles.some(
      (profile) =>
        profile.name.trim().toLowerCase() ===
          current.name.trim().toLowerCase() &&
        profile.email.trim().toLowerCase() ===
          current.email.trim().toLowerCase(),
    );
    if (!exists) {
      await addProfile(current);
    }
  }
  return getProfiles();
};

export default function useProfiles() {
  return useQuery({
    queryKey: profilesQueryKey,
    queryFn: profilesQueryFn,
  });
}
