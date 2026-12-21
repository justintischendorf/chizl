import { useMutation } from "@tanstack/react-query";
import { ArchiveArrowDown } from "lucide-react";

import { BouncingDots } from "../../../../components/ui/bouncing-dots";
import Button from "../../../../components/ui/button";
import { Checkbox } from "../../../../components/ui/checkbox";
import { Separator } from "../../../../components/ui/separator";
import { WanderingEyes } from "../../../../components/ui/wandering-eyes";
import useErrorToast from "../../../../hooks/use-error-toast";
import { getFileStatus } from "../../../../lib/file-status";
import { refreshBranches } from "../../../../lib/refresh-branches";
import { RepositoryProps } from "../../../../lib/repositories";
import { ChangedFile, stashChanges } from "../../../../lib/tauri";
import { cn } from "../../../../lib/utils";

type ChangesTabProps = {
  selectedRepository: RepositoryProps;
  changedFiles: ChangedFile[] | undefined;
  toBeCommitted: ChangedFile[];
  onToBeCommittedChange: (files: ChangedFile[]) => void;
};

export default function ChangesTab({
  selectedRepository,
  changedFiles,
  toBeCommitted,
  onToBeCommittedChange,
}: ChangesTabProps) {
  const { showError, errorDialog } = useErrorToast();

  const selectAll = toBeCommitted.length === changedFiles?.length;

  const handleSelectAll = (checked: boolean) => {
    onToBeCommittedChange(checked ? (changedFiles ?? []) : []);
  };

  const handleSelectRow = (file: ChangedFile, checked: boolean) => {
    onToBeCommittedChange(
      checked
        ? [...toBeCommitted, file]
        : toBeCommitted.filter((f) => f.path !== file.path),
    );
  };

  const { mutate: stash, isPending: isStashing } = useMutation({
    mutationFn: () => stashChanges(selectedRepository.path),
    onSuccess: () => {
      refreshBranches(selectedRepository.path);
    },
    onError: (e) => showError("Could not stash changes", e),
  });

  return (
    <>
      {!!changedFiles?.length && (
        <>
          <div className="flex items-center gap-1">
            <Checkbox
              id="select-all"
              aria-label="Select all files"
              checked={selectAll}
              onCheckedChange={handleSelectAll}
            />
            <div className="flex flex-1 items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {toBeCommitted.length} of {changedFiles?.length} files selected
              </span>
              <div className="flex gap-1">
                <Button
                  type="button"
                  aria-label={"Stash all changes"}
                  title={"Stash all changes"}
                  variant={"outline"}
                  disabled={isStashing || toBeCommitted.length === 0}
                  aria-busy={isStashing}
                  size={"xs"}
                  onClick={(e) => {
                    e.preventDefault();
                    stash();
                  }}
                  className={isStashing ? "disabled:opacity-100" : ""}
                >
                  {isStashing ? (
                    <BouncingDots className="w-2.5 lg:w-6" />
                  ) : (
                    <span className="flex min-w-0 items-center gap-1">
                      <ArchiveArrowDown className="size-3 shrink-0" />
                      <span className="hidden text-xs lg:inline">Stash</span>
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </div>
          <Separator />
        </>
      )}
      {changedFiles?.length !== 0 ? (
        changedFiles?.map((file) => (
          <div key={file.path} className="shrink-0 truncate">
            <div className="flex items-center gap-1">
              <Checkbox
                id={file.path}
                aria-label={`Select ${file.path}`}
                checked={toBeCommitted.includes(file)}
                onCheckedChange={(checked) =>
                  handleSelectRow(file, checked === true)
                }
              />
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
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
          <div className="flex items-start justify-end">
            <WanderingEyes className="h-6 [--duration:16s]" />
            <span className="-translate-x-2 -translate-y-2">?</span>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium">Nothing to carve</p>
            <p className="text-xs text-muted-foreground">
              No changes here yet. I'm keeping an eye out.
            </p>
          </div>
        </div>
      )}
      {errorDialog}
    </>
  );
}
