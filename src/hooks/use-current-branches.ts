import { useQueries } from "@tanstack/react-query";

import { RepositoryProps } from "../lib/repositories";
import {
  currentBranchQueryFn,
  currentBranchQueryKey,
} from "./use-current-branch";

export default function useCurrentBranches(repositories: RepositoryProps[]) {
  return useQueries({
    queries: repositories.map((repo) => ({
      queryKey: currentBranchQueryKey(repo.path),
      queryFn: () => currentBranchQueryFn(repo.path),
      refetchInterval: 30000,
    })),
    combine: (results) => ({
      data: results.map((result) => result.data),
      isLoading: results.some((result) => result.isLoading),
      error: results.find((result) => result.error)?.error ?? null,
    }),
  });
}
