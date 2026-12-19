import { changedFilesQueryKey } from "../hooks/use-changed-files";
import { currentBranchQueryKey } from "../hooks/use-current-branch";
import { repositoryBranchesQueryKey } from "../hooks/use-repository-branches";
import { queryClient } from "./query-client";

export async function refreshBranches(path: string) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: currentBranchQueryKey(path) }),
    queryClient.invalidateQueries({
      queryKey: repositoryBranchesQueryKey(path),
    }),
    queryClient.invalidateQueries({ queryKey: changedFilesQueryKey(path) }),
  ]);
}
