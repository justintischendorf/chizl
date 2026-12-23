import { useQuery } from "@tanstack/react-query";
import { check } from "@tauri-apps/plugin-updater";

export const updateQueryKey = () => ["update"];

export default function useUpdate() {
  return useQuery({
    queryKey: updateQueryKey(),
    queryFn: async () => check(),
    staleTime: Infinity,
    refetchInterval: 1000 * 60 * 60,
  });
}
