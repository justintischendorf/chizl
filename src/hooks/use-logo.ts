import { useQuery } from "@tanstack/react-query";

import { getLogo } from "../lib/tauri";

export const logoQueryKey = (paths: string[]) => ["logos", [...paths].sort()];

export default function useLogo(paths: string[]) {
  return useQuery({
    queryKey: logoQueryKey(paths),
    queryFn: async (): Promise<Record<string, string>> =>
      Object.fromEntries(
        await Promise.all(
          paths.map(async (path) => [path, await getLogo(path)] as const),
        ),
      ),
    refetchInterval: 3600000,
    staleTime: Infinity,
  });
}
