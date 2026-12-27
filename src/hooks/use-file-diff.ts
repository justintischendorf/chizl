import { useQuery } from "@tanstack/react-query";

import { getFileDiff } from "../lib/tauri";

export const fileDiffQueryKey = (
  path: string | undefined,
  file: string | undefined,
  branch: string | undefined,
  stashed: boolean,
) => ["file-diff", path, file, branch, stashed];

export default function useFileDiff(
  path: string | undefined,
  file: string | undefined,
  branch: string | undefined,
  stashed: boolean,
) {
  return useQuery({
    queryKey: fileDiffQueryKey(path, file, branch, stashed),
    queryFn: async () => getFileDiff(path!, file!, branch ?? "", stashed),
    enabled: !!path && !!file && (!stashed || !!branch),
    refetchInterval: 5000,
  });
}
