import { useQuery } from "@tanstack/react-query";

import { getChangedFiles } from "../lib/tauri";

export const changedFilesQueryKey = (path: string) => ["changed-files", path];

export default function useChangedFiles(path: string) {
  return useQuery({
    queryKey: changedFilesQueryKey(path),
    queryFn: () => getChangedFiles(path),
    refetchInterval: 5000,
  });
}
