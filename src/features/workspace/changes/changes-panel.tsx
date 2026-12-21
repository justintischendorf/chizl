import { useMutation } from "@tanstack/react-query";
import { ArchiveArrowDown, ArchiveArrowUp, Rocket } from "lucide-react";
import { useState } from "react";

import { BouncingDots } from "../../../components/ui/bouncing-dots";
import Button from "../../../components/ui/button";
import { Checkbox } from "../../../components/ui/checkbox";
import { Separator } from "../../../components/ui/separator";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../components/ui/tabs";
import { toast } from "../../../components/ui/toast";
import { WanderingEyes } from "../../../components/ui/wandering-eyes";
import useErrorToast from "../../../hooks/use-error-toast";
import { getFileStatus } from "../../../lib/file-status";
import { refreshBranches } from "../../../lib/refresh-branches";
import { RepositoryProps } from "../../../lib/repositories";
import {
  Branch,
  ChangedFile,
  restoreStash,
  stashChanges,
  StashedFile,
} from "../../../lib/tauri";
import { cn } from "../../../lib/utils";
import CommitForm from "./commit-form";

type ChangesPanelProps = {
  selectedRepository: RepositoryProps;
  currentBranch: Branch | null | undefined;
  changedFiles: ChangedFile[] | undefined;
  stashedFiles: StashedFile[] | undefined;
};

export default function ChangesPanel({
  selectedRepository,
  currentBranch,
  changedFiles,
  stashedFiles,
}: ChangesPanelProps) {
  const [toBeCommitted, setToBeCommitted] = useState<ChangedFile[]>(
    changedFiles ?? [],
  );

  const { showError, errorDialog } = useErrorToast();

  const selectAll = toBeCommitted.length === changedFiles?.length;

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setToBeCommitted(changedFiles ?? []);
    } else {
      setToBeCommitted([]);
    }
  };

  const handleSelectRow = (file: ChangedFile, checked: boolean) => {
    if (checked) {
      setToBeCommitted([...toBeCommitted, file]);
    } else {
      setToBeCommitted(toBeCommitted.filter((f) => f.path !== file.path));
    }
  };

  const [preLoadedFiles, setPreLoadedFiles] = useState(changedFiles);
  if (changedFiles !== preLoadedFiles) {
    setPreLoadedFiles(changedFiles);
    setToBeCommitted(changedFiles ?? []);
  }

  const { mutate: stash, isPending: isStashing } = useMutation({
    mutationFn: () => stashChanges(selectedRepository.path),
    onSuccess: () => {
      refreshBranches(selectedRepository.path);
    },
    onError: (e) => showError("Could not stash changes", e),
  });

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
    <div className="flex min-w-0 flex-1 flex-col justify-between px-2">
      <Tabs defaultValue="changes" className="min-h-0 flex-1">
        <TabsList variant="line">
          <TabsTrigger value="changes">Changes</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="stash">Stash</TabsTrigger>
        </TabsList>
        <TabsContent
          value="changes"
          className="mt-1 flex min-h-0 flex-col gap-1 overflow-y-auto"
        >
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
                    {toBeCommitted.length} of {changedFiles?.length} files
                    selected
                  </span>
                  <Button
                    type="button"
                    aria-label={"Stash changes"}
                    title={"Stash changes"}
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
                      <BouncingDots className="w-6" />
                    ) : (
                      <span className="flex min-w-0 items-center gap-1">
                        <ArchiveArrowDown className="size-3 shrink-0" />
                        <span className="text-xs">Stash</span>
                      </span>
                    )}
                  </Button>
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
        </TabsContent>
        <TabsContent value="history">
          <div className="flex h-full w-full items-center justify-center gap-1">
            <span className="text-xs text-muted-foreground">Coming soon.</span>
            <Rocket className="size-5 text-muted-foreground" />
          </div>
        </TabsContent>
        <TabsContent
          value="stash"
          className="flex min-h-0 flex-col gap-2 overflow-y-auto"
        >
          {!!stashedFiles?.length && (
            <>
              <div className="flex items-center gap-1">
                <div className="flex flex-1 items-center justify-end">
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
                    className={isRestoring ? "disabled:opacity-100" : "w-full"}
                  >
                    {isRestoring ? (
                      <BouncingDots className="w-6" />
                    ) : (
                      <span className="flex min-w-0 items-center gap-1">
                        <ArchiveArrowUp className="size-3 shrink-0" />
                        <span className="text-xs">Restore</span>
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
              <span className="text-xs text-muted-foreground">
                Stash is empty.
              </span>
            </div>
          )}
        </TabsContent>
      </Tabs>
      <CommitForm
        selectedRepository={selectedRepository}
        currentBranch={currentBranch}
        toBeCommitted={toBeCommitted}
      />
      {errorDialog}
    </div>
  );
}
