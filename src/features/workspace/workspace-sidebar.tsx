import { useMutation } from "@tanstack/react-query";
import {
  ChevronRight,
  CloudDownload,
  Cog,
  FolderOpen,
  FolderPlus,
  GitBranch,
  Plus,
  X,
} from "lucide-react";
import { useState } from "react";

import AddExistingRepositoryDialog from "../../components/add-existing-repository-dialog";
import CloneRepositoryDialog from "../../components/clone-repository-dialog";
import CreateNewRepositoryDialog from "../../components/create-new-repository-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import { BouncingDots } from "../../components/ui/bouncing-dots";
import Button from "../../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "../../components/ui/dropdown-menu";
import { Separator } from "../../components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "../../components/ui/sidebar";
import useErrorToast from "../../hooks/use-error-toast";
import { repositoriesQueryKey } from "../../hooks/use-repositories";
import { ProfileProps } from "../../lib/profiles";
import { queryClient } from "../../lib/query-client";
import { removeRepository, RepositoryProps } from "../../lib/repositories";
import { Branch } from "../../lib/tauri";
import { cn } from "../../lib/utils";
import { SettingsDialog } from "./settings/settings-dialog";

type WorkspaceSidebarProps = {
  repositories: RepositoryProps[];
  selectedRepository: RepositoryProps;
  currentBranches: (Branch | null | undefined)[];
  profiles: ProfileProps[] | undefined;
  currentProfile: ProfileProps | undefined;
  onSelect: (path: string) => void;
};

export default function WorkspaceSidebar({
  repositories,
  selectedRepository,
  currentBranches,
  profiles,
  currentProfile,
  onSelect,
}: WorkspaceSidebarProps) {
  const [isSettingsDialogOpen, setIsSettingsDialogOpen] = useState(false);
  const [isCreateNewRepositoryOpen, setIsCreateNewRepositoryOpen] =
    useState(false);
  const [isAddExistingRepositoryOpen, setIsAddExistingRepositoryOpen] =
    useState(false);
  const [isCloneRepositoryOpen, setIsCloneRepositoryOpen] = useState(false);
  const [alertDialogOpen, setAlertDialogOpen] = useState<boolean>(false);

  const { showError, errorDialog } = useErrorToast();

  const { mutate: remove, isPending: isRemoving } = useMutation({
    mutationFn: () => removeRepository(selectedRepository.path),
    onError: (e) => showError(`Could not remove ${selectedRepository.name}`, e),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: repositoriesQueryKey }),
  });

  return (
    <Sidebar>
      <SidebarHeader className="h-12 shrink-0 justify-center">
        <SidebarMenu className="flex flex-row">
          <SidebarMenuItem className="flex w-full items-center justify-between">
            <span className="text-xs text-muted-foreground">Repositories</span>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    aria-label="New repository"
                    title="New repository"
                    variant="outline"
                    size={"icon-sm"}
                  />
                }
              >
                <Plus className="size-3 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>New repository</DropdownMenuLabel>
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.preventDefault();
                      setIsAddExistingRepositoryOpen(true);
                    }}
                  >
                    <FolderOpen className="size-3" />
                    <span>Add existing</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.preventDefault();
                      setIsCreateNewRepositoryOpen(true);
                    }}
                  >
                    <FolderPlus className="size-3" />
                    <span>Create new</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.preventDefault();
                      setIsCloneRepositoryOpen(true);
                    }}
                  >
                    <CloudDownload className="size-3" />
                    <span>Clone</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {repositories.map((repo, index) => (
            <SidebarMenuItem key={repo.path}>
              <SidebarMenuButton
                type="button"
                aria-current={repo.path === selectedRepository.path}
                onClick={(e) => {
                  e.preventDefault();
                  onSelect(repo.path);
                }}
                className={cn(
                  "bg-transparent py-8 pr-4 transition-colors hover:bg-muted",
                  repo.path === selectedRepository.path && "bg-muted",
                )}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary-subdued p-1 text-xxs text-primary-emphasis">
                    {repo.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="max-w-[90%] truncate text-xs text-foreground">
                        {repo.name}
                      </span>
                      {repo.path === selectedRepository.path && (
                        <Button
                          type="button"
                          aria-label={"Remove repository"}
                          title={"Remove repository"}
                          variant={"ghost"}
                          disabled={isRemoving}
                          aria-busy={isRemoving}
                          size={"xs"}
                          onClick={(e) => {
                            e.preventDefault();
                            setAlertDialogOpen(true);
                          }}
                          className={cn(
                            "absolute top-2 right-2",
                            isRemoving && "disabled:opacity-100",
                          )}
                        >
                          {isRemoving ? (
                            <BouncingDots className="w-2.5 lg:w-6" />
                          ) : (
                            <X className="size-5 shrink-0" />
                          )}
                        </Button>
                      )}
                    </div>
                    <div className="flex min-w-0 items-center gap-1">
                      <GitBranch className="text-muted-foreground" />
                      <span className="truncate text-xxs text-muted-foreground">
                        {currentBranches[index]?.name}
                      </span>
                    </div>
                  </div>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
        <SidebarGroup />
      </SidebarContent>
      <Separator />
      <SidebarFooter>
        <div className="flex items-center justify-between">
          <span className="px-2 text-xxs text-muted-foreground">
            Committing as
          </span>
          <Button
            type="button"
            aria-label="Open settings"
            title="Open settings"
            variant={"ghost"}
            size={"icon-xs"}
            className="text-muted-foreground hover:text-foreground"
            onClick={(e) => {
              e.preventDefault();
              setIsSettingsDialogOpen(true);
            }}
          >
            <Cog className="size-4 shrink-0" />
          </Button>
        </div>
        <Button
          type="button"
          aria-label="Change commit identity"
          title="Change commit identity"
          variant={"ghost"}
          className="group/commit h-auto w-full justify-start gap-2.5 px-2 pb-2 text-left"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-subdued text-xxs text-primary-emphasis">
            {currentProfile?.name.slice(0, 2).toUpperCase()}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-xs text-foreground">
              {currentProfile?.name}
            </span>
            <span className="truncate text-xxs text-muted-foreground">
              {currentProfile?.email}
            </span>
          </span>
          <ChevronRight className="size-3.5 text-muted-foreground transition-all duration-150 ease-in-out group-hover/commit:translate-x-1" />
        </Button>
      </SidebarFooter>
      <SettingsDialog
        open={isSettingsDialogOpen}
        onOpenChange={setIsSettingsDialogOpen}
        profiles={profiles}
        currentProfile={currentProfile}
        onError={(title, error) => {
          setIsSettingsDialogOpen(false);
          showError(title, error);
        }}
      />
      <AddExistingRepositoryDialog
        open={isAddExistingRepositoryOpen}
        onOpenChange={setIsAddExistingRepositoryOpen}
        repositories={repositories}
      />
      <CreateNewRepositoryDialog
        open={isCreateNewRepositoryOpen}
        onOpenChange={setIsCreateNewRepositoryOpen}
        repositories={repositories}
      />
      <CloneRepositoryDialog
        open={isCloneRepositoryOpen}
        onOpenChange={setIsCloneRepositoryOpen}
        repositories={repositories}
      />
      <AlertDialog open={alertDialogOpen} onOpenChange={setAlertDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader className="min-w-0">
            <AlertDialogTitle className="flex w-full min-w-0 gap-1">
              <span className="shrink-0">Remove</span>
              <span className="min-w-0 truncate">
                {selectedRepository.name}
              </span>
              <span className="shrink-0">from Chizl?</span>
            </AlertDialogTitle>
            <AlertDialogDescription>
              It will only be removed from the list. The folder and its Git
              history stay on your disk, and you can add it again anytime.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                setAlertDialogOpen(false);
                remove();
              }}
            >
              Remove repository
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {errorDialog}
    </Sidebar>
  );
}
