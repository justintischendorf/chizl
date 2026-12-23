import { useQuery } from "@tanstack/react-query";

import { getCurrentBranch } from "../lib/tauri";

export const currentBranchQueryKey = (path: string) => ["current-branch", path];

export const currentBranchQueryFn = (path: string) => getCurrentBranch(path);

export default function useCurrentBranch(path: string) {
  return useQuery({
    queryKey: currentBranchQueryKey(path),
    queryFn: () => currentBranchQueryFn(path),
    refetchInterval: 5000,
  });
}
