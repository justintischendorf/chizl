import { useQuery } from "@tanstack/react-query";

import { getFileDiff } from "../lib/tauri";

export const fileDiffQueryKey = (
  path: string | undefined,
  file: string | undefined,
) => ["file-diff", path, file];

export default function useFileDiff(
  path: string | undefined,
  file: string | undefined,
) {
  return useQuery({
    queryKey: fileDiffQueryKey(path, file),
    queryFn: async () => getFileDiff(path!, file!),
    enabled: !!path && !!file,
    refetchInterval: 5000,
  });
}
