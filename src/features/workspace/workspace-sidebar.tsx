import { useMutation } from "@tanstack/react-query";
import { convertFileSrc } from "@tauri-apps/api/core";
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
import { motion, Reorder } from "motion/react";
import { useRef, useState } from "react";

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
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../../components/ui/command";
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
  useSidebar,
} from "../../components/ui/sidebar";
import { currentProfileQueryKey } from "../../hooks/use-current-profile";
import useErrorToast from "../../hooks/use-error-toast";
import useLogo from "../../hooks/use-logo";
import { repositoriesQueryKey } from "../../hooks/use-repositories";
import { ProfileProps } from "../../lib/profiles";
import { queryClient } from "../../lib/query-client";
import {
  removeRepository,
  RepositoryProps,
  saveRepositoryOrder,
} from "../../lib/repositories";
import { Branch, switchProfile } from "../../lib/tauri";
import { cn } from "../../lib/utils";
import { SettingsDialog } from "./settings/settings-dialog";
import Updater from "./updater";

const MotionSidebarContent = motion.create(SidebarContent);

const hasSameOrder = (a: RepositoryProps[], b: RepositoryProps[]) =>
  a.length === b.length && a.every((repo, i) => repo.path === b[i]?.path);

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
  const [isSwitchProfileOpen, setIsSwitchProfileOpen] =
    useState<boolean>(false);
  const [orderedRepositories, setOrderedRepositories] = useState(repositories);
  const [previousRepositories, setPreviousRepositories] =
    useState(repositories);
  const orderRef = useRef<RepositoryProps[]>([]);
  const isDraggingRef = useRef(false);

  if (repositories !== previousRepositories) {
    setPreviousRepositories(repositories);
    setOrderedRepositories(repositories);
  }

  const { state: sidebarState } = useSidebar();
  const { data: logos = {} } = useLogo(repositories.map((r) => r.path));
  const { showError, errorDialog } = useErrorToast();

  const { mutate: remove, isPending: isRemoving } = useMutation({
    mutationFn: () => removeRepository(selectedRepository.path),
    onError: (e) => showError(`Could not remove ${selectedRepository.name}`, e),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: repositoriesQueryKey }),
  });

  const { mutate: switchProfiles, isPending: isSwitching } = useMutation({
    mutationFn: async ({ name, email }: ProfileProps) =>
      switchProfile(name, email),
    onError: (e) => showError("Failed to switch profile", e),
    onSettled: () => {
      setIsSwitchProfileOpen(false);
      return queryClient.invalidateQueries({
        queryKey: currentProfileQueryKey(),
      });
    },
  });

  const { mutate: reorder } = useMutation({
    mutationFn: saveRepositoryOrder,
    onError: (e) => {
      setOrderedRepositories(repositories);
      showError("Could not save order", e);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: repositoriesQueryKey }),
  });

  const handleReorder = (next: RepositoryProps[]) => {
    orderRef.current = next;
    setOrderedRepositories(next);
  };

  const handleDragEnd = () => {
    setTimeout(() => {
      isDraggingRef.current = false;
    }, 0);
    if (hasSameOrder(orderRef.current, repositories)) return;
    reorder(orderRef.current);
  };

  return (
    <Sidebar collapsible="icon" variant="floating">
      <SidebarHeader className="h-12 shrink-0 justify-center">
        <SidebarMenu className="flex flex-row">
          <SidebarMenuItem className="flex w-full items-center justify-between group-data-[collapsible=icon]:justify-center">
            <div className="flex items-center gap-1">
              <span className="text-xs font-bold text-muted-foreground group-data-[collapsible=icon]:hidden">
                REPOSITORIES
              </span>
              <span className="flex shrink-0 items-center justify-center rounded-xl bg-foreground/5 px-2 text-xxs text-muted-foreground group-data-[collapsible=icon]:hidden">
                {orderedRepositories.length}
              </span>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    aria-label="New repository"
                    title="New repository"
                    variant="ghost"
                    size={"icon-sm"}
                  />
                }
              >
                <Plus className="size-4" />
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
      <MotionSidebarContent layoutScroll>
        <Reorder.Group
          as="ul"
          axis="y"
          values={orderedRepositories}
          onReorder={handleReorder}
          data-slot="sidebar-menu"
          data-sidebar="menu"
          className="flex w-full min-w-0 flex-col gap-0"
        >
          {orderedRepositories.map((repo) => (
            <Reorder.Item
              key={repo.path}
              value={repo}
              as="li"
              data-slot="sidebar-menu-item"
              data-sidebar="menu-item"
              className="group/menu-item relative px-2"
              onDragStart={() => {
                isDraggingRef.current = true;
                orderRef.current = orderedRepositories;
              }}
              onDragEnd={handleDragEnd}
            >
              <SidebarMenuButton
                type="button"
                aria-current={repo.path === selectedRepository.path}
                onClick={(e) => {
                  e.preventDefault();
                  if (isDraggingRef.current) return;
                  onSelect(repo.path);
                }}
                className={cn(
                  "bg-transparent py-8 pr-4 transition-colors group-data-[collapsible=icon]:p-1! hover:bg-muted active:bg-muted",
                  repo.path === selectedRepository.path && "bg-muted",
                )}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  {logos[repo.path] ? (
                    <img
                      src={convertFileSrc(logos[repo.path])}
                      className="h-6 w-6 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary-subdued p-1 text-xxs text-primary-emphasis">
                      {repo.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col gap-1 group-data-[collapsible=icon]:hidden">
                    <div className="flex items-center justify-between">
                      <span className="max-w-[90%] truncate text-xs text-foreground">
                        {repo.name}
                      </span>
                    </div>
                    <div className="flex min-w-0 items-center gap-1">
                      <GitBranch className="text-muted-foreground" />
                      <span className="truncate text-xxs text-muted-foreground">
                        {
                          currentBranches[
                            repositories.findIndex((r) => r.path === repo.path)
                          ]?.name
                        }
                      </span>
                    </div>
                  </div>
                </div>
              </SidebarMenuButton>
              {repo.path === selectedRepository.path &&
                sidebarState === "expanded" && (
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
                      "absolute top-2 right-4",
                      isRemoving && "disabled:opacity-100",
                    )}
                  >
                    {isRemoving ? (
                      <BouncingDots className="w-2.5 lg:w-6" />
                    ) : (
                      <X className="size-3 shrink-0" />
                    )}
                  </Button>
                )}
            </Reorder.Item>
          ))}
        </Reorder.Group>
        <SidebarGroup />
      </MotionSidebarContent>
      <Separator />
      <SidebarFooter>
        {isSwitching ? (
          <div className="flex h-full w-full items-center justify-center py-8">
            <BouncingDots
              className={cn("w-10", sidebarState === "collapsed" && "w-6")}
            />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between group-data-[collapsible=icon]:justify-center">
              <span className="px-2 text-xxs text-muted-foreground group-data-[collapsible=icon]:hidden">
                Committing as
              </span>
              <div className="flex items-center">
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
                {sidebarState === "expanded" && <Updater />}
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <Button
                type="button"
                aria-label="Switch profile"
                title="Switch profile"
                variant={"ghost"}
                disabled={isSwitching}
                aria-busy={isSwitching}
                onClick={(e) => {
                  e.preventDefault();
                  setIsSwitchProfileOpen(true);
                }}
                className={cn(
                  "group/commit h-auto w-full",
                  isSwitching && "disabled:opacity-100",
                  sidebarState === "expanded" &&
                    "justify-start gap-2.5 px-2 pb-2 text-left",
                )}
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-subdued text-xxs text-primary-emphasis">
                  {currentProfile?.name.slice(0, 2).toUpperCase()}
                </span>
                {sidebarState === "expanded" && (
                  <>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-xs text-foreground">
                        {currentProfile?.name}
                      </span>
                      <span className="truncate text-xxs text-muted-foreground">
                        {currentProfile?.email}
                      </span>
                    </span>
                    <ChevronRight className="size-3.5 text-muted-foreground transition-all duration-150 ease-in-out group-hover/commit:translate-x-1" />
                  </>
                )}
              </Button>
              <CommandDialog
                open={isSwitchProfileOpen}
                onOpenChange={setIsSwitchProfileOpen}
              >
                <Command>
                  <CommandInput placeholder="Type a profile to search..." />
                  <CommandList>
                    <CommandEmpty>No profiles found.</CommandEmpty>
                    <CommandGroup heading="Profiles">
                      {profiles?.map((profile) => (
                        <CommandItem
                          key={`${profile.name}<${profile.email}>`}
                          value={`${profile.name} ${profile.email}`}
                          onSelect={() => {
                            switchProfiles(profile);
                            setIsSwitchProfileOpen(false);
                          }}
                        >
                          <div className="flex w-full items-center justify-center gap-2">
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-subdued text-xxs text-primary-emphasis">
                              {profile?.name.slice(0, 2).toUpperCase()}
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                              <span className="truncate text-sm text-foreground">
                                {profile?.name}
                              </span>
                              <span className="truncate text-xs text-muted-foreground">
                                {profile?.email}
                              </span>
                            </span>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </CommandDialog>
            </div>
          </>
        )}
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
