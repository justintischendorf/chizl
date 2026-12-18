import { useMutation } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, GitBranch, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

import { OpenInEditor } from "../../components/icons";
import NewBranchDialog from "../../components/new-branch-dialog";
import ToastDialog from "../../components/toast-dialog";
import { BouncingDots } from "../../components/ui/bouncing-dots";
import Button from "../../components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "../../components/ui/combobox";
import { SidebarInset, SidebarTrigger } from "../../components/ui/sidebar";
import { Skeleton } from "../../components/ui/skeleton";
import { toast } from "../../components/ui/toast";
import useCurrentBranch, {
  currentBranchQueryKey,
} from "../../hooks/use-current-branch";
import useRepositoryBranches, {
  repositoryBranchesQueryKey,
} from "../../hooks/use-repository-branches";
import { queryClient } from "../../lib/query-client";
import { openInEditor, RepositoryProps } from "../../lib/repositories";
import {
  fetchOrigin,
  publishBranch,
  switchCurrentBranch,
} from "../../lib/tauri";

export default function WorkspaceSidebarInset({
  selectedRepository,
}: {
  selectedRepository: RepositoryProps;
}) {
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const [errorTitle, setErrorTitle] = useState<string>("");
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [isNewBranchDialogOpen, setIsNewBranchDialogOpen] = useState(false);

  const {
    data: repositoryBranches,
    error: repositoryBranchesError,
    isLoading: repositoryBranchesLoading,
  } = useRepositoryBranches(selectedRepository.path);

  const { data: currentBranch } = useCurrentBranch(selectedRepository.path);

  function showError(title: string, error: unknown) {
    const details = error instanceof Error ? error.message : String(error);
    const id = toast.add({
      type: "error",
      title,
      actionProps: {
        children: "Details",
        onClick() {
          setErrorTitle(title);
          setErrorDetails(details);
          toast.close(id);
        },
      },
    });
  }

  async function refreshBranches() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: currentBranchQueryKey(selectedRepository.path),
      }),
      queryClient.invalidateQueries({
        queryKey: repositoryBranchesQueryKey(selectedRepository.path),
      }),
    ]);
  }

  async function handleOpenInEditor() {
    try {
      await openInEditor(selectedRepository.path);
    } catch (e) {
      showError("Could not open in Visual Studio Code", e);
    }
  }

  async function handleFetchOrigin() {
    setIsFetching(true);
    try {
      await fetchOrigin(selectedRepository.path);
      await refreshBranches();
    } catch (e) {
      showError("Could not fetch origin", e);
    } finally {
      setIsFetching(false);
    }
  }

  async function handlePublishBranch() {
    if (!currentBranch) return;

    setIsPublishing(true);
    try {
      await publishBranch(selectedRepository.path, currentBranch.name);
      await refreshBranches();
    } catch (e) {
      showError("Could not publish branch", e);
    } finally {
      setIsPublishing(false);
    }
  }

  const { mutate: switchBranch, isPending: isSwitching } = useMutation({
    mutationFn: (branch: string) =>
      switchCurrentBranch(selectedRepository.path, branch),
    onSuccess: refreshBranches,
    onError: (e) => showError("Could not switch branch", e),
  });

  useEffect(() => {
    if (repositoryBranchesError) {
      showError("Could not load branches", repositoryBranchesError);
    }
  }, [repositoryBranchesError]);

  return (
    <SidebarInset>
      <div className="flex h-12 shrink-0 items-center justify-between gap-1 border-b border-border bg-foreground/3 pr-4 pl-2 backdrop-blur-[10px] backdrop-brightness-115 backdrop-saturate-130">
        <div className="flex items-center gap-1">
          <SidebarTrigger className="text-muted-foreground" />
          <div className="flex items-center gap-2">
            <span className="text-xs">{selectedRepository.name}</span>
            <span className="text-xs text-muted-foreground/50">/</span>
          </div>
          {repositoryBranchesLoading ? (
            <Skeleton className="h-7 w-60" />
          ) : (
            <Combobox
              items={repositoryBranches}
              value={currentBranch?.name}
              onValueChange={(value) => {
                if (value) switchBranch(value);
              }}
            >
              <ComboboxTrigger
                disabled={isSwitching}
                render={
                  <Button
                    variant={"outline"}
                    size={"sm"}
                    className="w-60 justify-start"
                  />
                }
              >
                <GitBranch className="text-primary" />
                <span className="min-w-0 flex-1 truncate text-left">
                  <ComboboxValue placeholder="Select a branch" />
                </span>
              </ComboboxTrigger>
              <ComboboxContent>
                <ComboboxInput
                  showTrigger={false}
                  placeholder="Search branches"
                />
                <ComboboxEmpty>No branches found.</ComboboxEmpty>
                <ComboboxList>
                  {(branch: string) => (
                    <ComboboxItem key={branch} value={branch}>
                      <GitBranch className="text-primary" />
                      <span className="min-w-0 flex-1 truncate">{branch}</span>
                    </ComboboxItem>
                  )}
                </ComboboxList>
                <Button
                  type="button"
                  aria-label="Create new branch"
                  title="Create new branch"
                  variant={"default"}
                  size={"sm"}
                  onClick={(e) => {
                    e.preventDefault();
                    setIsNewBranchDialogOpen(true);
                  }}
                  className="w-full"
                >
                  Create new branch
                </Button>
              </ComboboxContent>
            </Combobox>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            aria-label="Open in VSCode"
            title="Open in VSCode"
            variant={"ghost"}
            size={"icon-sm"}
            onClick={(e) => {
              e.preventDefault();
              handleOpenInEditor();
            }}
            className="text-primary hover:text-primary-emphasis"
          >
            <OpenInEditor />
          </Button>
          {repositoryBranchesLoading ? (
            <>
              <Skeleton className="h-7 w-15" />
              <Skeleton className="h-7 w-15" />
              <Skeleton className="h-7 w-15" />
            </>
          ) : (
            <>
              <Button
                type="button"
                aria-label="Fetch"
                title="Fetch"
                variant={"outline"}
                size={"sm"}
                disabled={isFetching}
                onClick={(e) => {
                  e.preventDefault();
                  handleFetchOrigin();
                }}
              >
                {isFetching ? (
                  <BouncingDots className="w-6" />
                ) : (
                  <>
                    <RefreshCw />
                    <span className="text-xxs">Fetch</span>
                  </>
                )}
              </Button>
              <Button
                type="button"
                aria-label="Pull"
                title="Pull"
                disabled={
                  !currentBranch?.upstream || currentBranch.behind === 0
                }
                variant={"outline"}
                size={"sm"}
              >
                <ArrowDown />
                <span className="text-xxs">
                  Pull{currentBranch?.behind ? ` ${currentBranch.behind}` : ""}
                </span>
              </Button>
              {!currentBranch?.upstream ? (
                <Button
                  type="button"
                  aria-label="Publish"
                  title="Publish"
                  variant={"default"}
                  size={"sm"}
                  disabled={isPublishing || !currentBranch}
                  onClick={handlePublishBranch}
                >
                  {isPublishing ? (
                    <BouncingDots className="w-6" />
                  ) : (
                    <>
                      <ArrowUp />
                      <span className="text-xxs">Publish</span>
                    </>
                  )}
                </Button>
              ) : (
                <Button
                  type="button"
                  aria-label="Push"
                  title="Push"
                  disabled={currentBranch.ahead === 0}
                  variant={"default"}
                  size={"sm"}
                >
                  <ArrowUp />
                  <span className="text-xxs">
                    Push
                    {currentBranch.ahead > 0 ? ` ${currentBranch.ahead}` : ""}
                  </span>
                </Button>
              )}
            </>
          )}
        </div>
      </div>
      <NewBranchDialog
        open={isNewBranchDialogOpen}
        onOpenChange={setIsNewBranchDialogOpen}
        selectedRepository={selectedRepository}
      />
      <ToastDialog
        open={errorDetails !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setErrorDetails(null);
        }}
        details={errorDetails ?? ""}
        title={errorTitle}
      />
    </SidebarInset>
  );
}
