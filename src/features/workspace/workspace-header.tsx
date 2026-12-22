import { useMutation } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  CloudUpload,
  GitBranch,
  Pencil,
  PencilLine,
  RefreshCw,
  Trash,
} from "lucide-react";
import { useState } from "react";

import { OpenInEditor } from "../../components/icons";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "../../components/ui/dropdown-menu";
import { SidebarTrigger } from "../../components/ui/sidebar";
import useErrorToast from "../../hooks/use-error-toast";
import { refreshBranches } from "../../lib/refresh-branches";
import { openInEditor, RepositoryProps } from "../../lib/repositories";
import {
  Branch,
  ChangedFile,
  fetchOrigin,
  publishBranch,
  pullChanges,
  pushChanges,
  switchCurrentBranch,
} from "../../lib/tauri";
import DeleteBranchDialog from "./delete-branch-dialog";
import NewBranchDialog from "./new-branch-dialog";
import PublishRepositoryDialog from "./publish-repository-dialog";
import RenameBranchDialog from "./rename-branch-dialog";
import BringChangesDialog from "./switch-branch-dialog";

type WorkspaceHeaderProps = {
  selectedRepository: RepositoryProps;
  currentBranch: Branch | null | undefined;
  changedFiles: ChangedFile[] | undefined;
  repositoryBranches: string[] | undefined;
  hasOrigin: boolean | undefined;
};

export default function WorkspaceHeader({
  selectedRepository,
  currentBranch,
  changedFiles,
  repositoryBranches,
  hasOrigin,
}: WorkspaceHeaderProps) {
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [isPulling, setIsPulling] = useState<boolean>(false);
  const [isPushing, setIsPushing] = useState<boolean>(false);
  const [isNewBranchDialogOpen, setIsNewBranchDialogOpen] = useState(false);
  const [isBranchComboboxOpen, setIsBranchComboboxOpen] = useState(false);
  const [isPublishRepositoryDialogOpen, setIsPublishRepositoryDialogOpen] =
    useState(false);
  const [isBringChangesDialogOpen, setIsBringChangesDialogOpen] =
    useState<boolean>(false);
  const [isRenameBranchDialogOpen, setIsRenameBranchDialogOpen] =
    useState<boolean>(false);
  const [isDeleteBranchDialogOpen, setIsDeleteBranchDialogOpen] =
    useState<boolean>(false);
  const [targetBranch, setTargetBranch] = useState<string>("");

  const { showError, errorDialog } = useErrorToast();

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
      await refreshBranches(selectedRepository.path);
    } catch (e) {
      showError("Could not fetch origin", e);
    } finally {
      setIsFetching(false);
    }
  }

  async function handlePublishBranch() {
    setIsPublishing(true);
    try {
      await publishBranch(selectedRepository.path, currentBranch!.name);
      await refreshBranches(selectedRepository.path);
    } catch (e) {
      showError("Could not publish branch", e);
    } finally {
      setIsPublishing(false);
    }
  }

  async function handlePull() {
    setIsPulling(true);
    try {
      await pullChanges(selectedRepository.path);
    } catch (e) {
      showError("Could not pull changes", e);
    } finally {
      await refreshBranches(selectedRepository.path);
      setIsPulling(false);
    }
  }

  async function handlePush() {
    setIsPushing(true);
    try {
      if (currentBranch)
        await pushChanges(selectedRepository.path, currentBranch?.name);
      await refreshBranches(selectedRepository.path);
    } catch (e) {
      showError("Could not push changes", e);
    } finally {
      setIsPushing(false);
    }
  }

  function handleBranchSwitch(value: string) {
    if (value === currentBranch?.name) return;
    if (!changedFiles?.length) {
      switchBranch(value);
      return;
    }
    setTargetBranch(value);
    setIsBringChangesDialogOpen(true);
  }

  const { mutate: switchBranch, isPending: isSwitching } = useMutation({
    mutationFn: (branch: string) =>
      switchCurrentBranch(selectedRepository.path, branch),
    onSuccess: () => refreshBranches(selectedRepository.path),
    onError: (e) => showError("Could not switch branch", e),
  });

  return (
    <>
      <div className="flex h-12 shrink-0 items-center justify-between gap-1 border-b border-border bg-foreground/3 pr-4 pl-2 backdrop-blur-[10px] backdrop-brightness-115 backdrop-saturate-130">
        <div className="flex items-center gap-1">
          <SidebarTrigger className="text-muted-foreground" />
          <div className="flex items-center gap-2">
            <span className="max-w-25 truncate text-xs">
              {selectedRepository.name}
            </span>
            <span className="text-xs text-muted-foreground/50">/</span>
          </div>
          <Combobox
            items={repositoryBranches}
            value={currentBranch?.name ?? null}
            open={isBranchComboboxOpen}
            onOpenChange={setIsBranchComboboxOpen}
            onValueChange={(value) => {
              if (value) handleBranchSwitch(value);
            }}
          >
            <ComboboxTrigger
              disabled={isSwitching}
              render={
                <Button
                  type="button"
                  aria-label={`Switch branch, current: ${currentBranch?.name ?? "none"}`}
                  title="Switch branch"
                  variant={"outline"}
                  size={"sm"}
                  className="w-60 justify-start"
                />
              }
            >
              <GitBranch className="text-primary" />
              <span className="min-w-0 flex-1 truncate text-left">
                <ComboboxValue placeholder="Select a branch">
                  {currentBranch?.name}
                </ComboboxValue>
              </span>
            </ComboboxTrigger>
            <ComboboxContent>
              <ComboboxInput
                showTrigger={false}
                aria-label="Search branches"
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
                  setIsBranchComboboxOpen(false);
                  setIsNewBranchDialogOpen(true);
                }}
                className="w-full"
              >
                Create new branch
              </Button>
            </ComboboxContent>
          </Combobox>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  aria-label="Rename or delete branch"
                  title="Rename or delete branch"
                  variant="ghost"
                  size={"icon-sm"}
                  className="text-muted-foreground"
                />
              }
            >
              <PencilLine className="size-3" />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <DropdownMenuLabel className="max-w-48 truncate">
                  {currentBranch?.name}
                </DropdownMenuLabel>
                <DropdownMenuItem
                  disabled={!!currentBranch?.upstream}
                  onClick={(e) => {
                    e.preventDefault();
                    setIsRenameBranchDialogOpen(true);
                  }}
                >
                  <Pencil className="size-3" />
                  <span>Rename branch</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={(e) => {
                    e.preventDefault();
                    setIsDeleteBranchDialogOpen(true);
                  }}
                >
                  <Trash className="size-3" />
                  <span>Delete branch</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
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
            className="text-primary"
          >
            <OpenInEditor />
          </Button>
          {hasOrigin === false && (
            <Button
              type="button"
              aria-label="Publish repository"
              title="Publish repository"
              size={"sm"}
              onClick={(e) => {
                e.preventDefault();
                setIsPublishRepositoryDialogOpen(true);
              }}
            >
              <span>Publish repository</span>
              <CloudUpload className="shrink-0" />
            </Button>
          )}
          {hasOrigin && (
            <>
              <Button
                type="button"
                aria-label="Fetch"
                title="Fetch"
                variant={"outline"}
                size={"sm"}
                disabled={isFetching}
                aria-busy={isFetching}
                className={isFetching ? "disabled:opacity-100" : undefined}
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
              {!currentBranch?.upstream ? (
                <Button
                  type="button"
                  aria-label="Publish branch"
                  title="Publish branch"
                  variant={"default"}
                  size={"sm"}
                  disabled={isPublishing || !currentBranch}
                  aria-busy={isPublishing}
                  className={isPublishing ? "disabled:opacity-100" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handlePublishBranch();
                  }}
                >
                  {isPublishing ? (
                    <BouncingDots className="w-6" />
                  ) : (
                    <>
                      <span className="text-xxs">Publish branch</span>
                      <CloudUpload className="shrink-0" />
                    </>
                  )}
                </Button>
              ) : (
                <>
                  <Button
                    type="button"
                    aria-label={
                      currentBranch.behind > 0
                        ? `Pull ${currentBranch.behind}`
                        : "Pull"
                    }
                    title="Pull"
                    disabled={currentBranch.behind === 0 || isPulling}
                    aria-busy={isPulling}
                    className={isPulling ? "disabled:opacity-100" : undefined}
                    variant={"outline"}
                    size={"sm"}
                    onClick={(e) => {
                      e.preventDefault();
                      handlePull();
                    }}
                  >
                    {isPulling ? (
                      <BouncingDots className="w-6" />
                    ) : (
                      <>
                        <ArrowDown />
                        <span className="text-xxs">
                          Pull
                          {currentBranch.behind > 0
                            ? ` ${currentBranch.behind}`
                            : ""}
                        </span>
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    aria-label={
                      currentBranch.ahead > 0
                        ? `Push ${currentBranch.ahead}`
                        : "Push"
                    }
                    title="Push"
                    disabled={currentBranch.ahead === 0 || isPushing}
                    aria-busy={isPushing}
                    className={isPushing ? "disabled:opacity-100" : undefined}
                    variant={"default"}
                    size={"sm"}
                    onClick={(e) => {
                      e.preventDefault();
                      handlePush();
                    }}
                  >
                    {isPushing ? (
                      <BouncingDots className="w-6" />
                    ) : (
                      <>
                        <ArrowUp />
                        <span className="text-xxs">
                          Push
                          {currentBranch.ahead > 0
                            ? ` ${currentBranch.ahead}`
                            : ""}
                        </span>
                      </>
                    )}
                  </Button>
                </>
              )}
            </>
          )}
        </div>
      </div>
      <BringChangesDialog
        open={isBringChangesDialogOpen}
        onOpenChange={setIsBringChangesDialogOpen}
        selectedRepository={selectedRepository}
        currentBranch={currentBranch}
        targetBranch={targetBranch}
      />
      <NewBranchDialog
        open={isNewBranchDialogOpen}
        onOpenChange={setIsNewBranchDialogOpen}
        selectedRepository={selectedRepository}
        repositoryBranches={repositoryBranches}
        currentBranch={currentBranch?.name}
      />
      <PublishRepositoryDialog
        open={isPublishRepositoryDialogOpen}
        onOpenChange={setIsPublishRepositoryDialogOpen}
        selectedRepository={selectedRepository}
      />
      <RenameBranchDialog
        open={isRenameBranchDialogOpen}
        onOpenChange={setIsRenameBranchDialogOpen}
        selectedRepository={selectedRepository}
        currentBranch={currentBranch}
      />
      <DeleteBranchDialog
        open={isDeleteBranchDialogOpen}
        onOpenChange={setIsDeleteBranchDialogOpen}
        selectedRepository={selectedRepository}
        currentBranch={currentBranch}
      />
      {errorDialog}
    </>
  );
}
