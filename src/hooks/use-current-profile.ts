import { useQuery } from "@tanstack/react-query";

import { getCurrentProfile } from "../lib/tauri";

export const currentProfileQueryKey = () => ["current-profile"];

export const currentProfileQueryFn = () => getCurrentProfile();

export default function useCurrentProfile() {
  return useQuery({
    queryKey: currentProfileQueryKey(),
    queryFn: () => currentProfileQueryFn(),
    refetchInterval: 5000,
  });
}
