import { useMutation } from "@tanstack/react-query";
import { ArchiveArrowUp } from "lucide-react";

import { BouncingDots } from "../../../../components/ui/bouncing-dots";
import Button from "../../../../components/ui/button";
import { Separator } from "../../../../components/ui/separator";
import { toast } from "../../../../components/ui/toast";
import useErrorToast from "../../../../hooks/use-error-toast";
import { getFileStatus } from "../../../../lib/file-status";
import { refreshBranches } from "../../../../lib/refresh-branches";
import { RepositoryProps } from "../../../../lib/repositories";
import { Branch, restoreStash, StashedFile } from "../../../../lib/tauri";
import { cn } from "../../../../lib/utils";

type StashTabProps = {
  selectedRepository: RepositoryProps;
  currentBranch: Branch | null | undefined;
  stashedFiles: StashedFile[] | undefined;
};

export default function StashTab({
  selectedRepository,
  currentBranch,
  stashedFiles,
}: StashTabProps) {
  const { showError, errorDialog } = useErrorToast();

  const { mutate: restore, isPending: isRestoring } = useMutation({
    mutationFn: (branch: string) =>
      restoreStash(selectedRepository.path, branch),
    onSuccess: (conflicts) => {
      refreshBranches(selectedRepository.path);
      if (conflicts) {
        toast.add({
          type: "warning",
          title: "Resolve conflicts before committing",
        });
      }
    },
    onError: (e) => showError("Could not restore stash", e),
  });

  return (
    <>
      {!!stashedFiles?.length && (
        <>
          <div className="flex items-center justify-between gap-2">
            <span className="min-w-0 truncate text-xs text-muted-foreground">
              {stashedFiles.length}{" "}
              {stashedFiles.length === 1 ? "file" : "files"} stashed
              {currentBranch && <> on {currentBranch.name}</>}
            </span>
            <div className="flex shrink-0 gap-1">
              <Button
                type="button"
                aria-label={"Restore changes"}
                title={"Restore changes"}
                variant={"outline"}
                disabled={isRestoring || !currentBranch}
                aria-busy={isRestoring}
                size={"xs"}
                onClick={(e) => {
                  e.preventDefault();
                  if (currentBranch) restore(currentBranch.name);
                }}
                className={isRestoring ? "disabled:opacity-100" : ""}
              >
                {isRestoring ? (
                  <BouncingDots className="w-2.5 lg:w-6" />
                ) : (
                  <span className="flex min-w-0 items-center gap-1">
                    <ArchiveArrowUp className="size-3 shrink-0" />
                    <span className="hidden text-xs lg:inline">Restore</span>
                  </span>
                )}
              </Button>
            </div>
          </div>
          <Separator />
        </>
      )}
      {stashedFiles?.length !== 0 ? (
        stashedFiles?.map((file) => (
          <div key={file.path} className="shrink-0 truncate">
            <div className="flex items-center gap-1">
              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-md text-xs leading-none font-medium",
                  getFileStatus(file.status) === "A"
                    ? "bg-positive-subdued text-positive"
                    : getFileStatus(file.status) === "M"
                      ? "bg-warning-subdued text-warning"
                      : "bg-destructive-subdued text-destructive",
                )}
              >
                {getFileStatus(file.status)}
              </span>
              <span className="text-xs">
                <span>{file.path.split("/").at(-1)} </span>
                <span className="text-muted-foreground">
                  {file.path.split("/").slice(0, -1).join("/")}
                </span>
              </span>
            </div>
          </div>
        ))
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center">
          <span className="text-xs text-muted-foreground">Stash is empty.</span>
        </div>
      )}
      {errorDialog}
    </>
  );
}
