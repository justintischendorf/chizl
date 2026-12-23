import { useQuery } from "@tanstack/react-query";

import { getRepositoryBranches } from "../lib/tauri";

export const repositoryBranchesQueryKey = (path: string) => [
  "repository-branches",
  path,
];

export const repositoryBranchesQueryFn = (path: string) =>
  getRepositoryBranches(path);

export default function useRepositoryBranches(path: string) {
  return useQuery({
    queryKey: repositoryBranchesQueryKey(path),
    queryFn: () => repositoryBranchesQueryFn(path),
    refetchInterval: 30000,
  });
}
