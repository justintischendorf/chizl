import { useQuery } from "@tanstack/react-query";

import { checkRemote } from "../lib/tauri";

export const hasOriginQueryKey = (path: string) => ["has-origin", path];

export default function useHasOrigin(path: string) {
  return useQuery({
    queryKey: hasOriginQueryKey(path),
    queryFn: async () =>
      (await checkRemote(path)).split("\n").includes("origin"),
    refetchInterval: 30000,
  });
}
