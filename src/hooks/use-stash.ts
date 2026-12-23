import { useQuery } from "@tanstack/react-query";

import { getStash } from "../lib/tauri";

export const stashesQueryKey = (path: string) => ["stash", path];

export const stashQueryKey = (path: string, branch: string | undefined) => [
  ...stashesQueryKey(path),
  branch,
];

export default function useStash(path: string, branch: string | undefined) {
  return useQuery({
    queryKey: stashQueryKey(path, branch),
    queryFn: () => getStash(path, branch!),
    enabled: !!branch,
    refetchInterval: 30000,
  });
}
