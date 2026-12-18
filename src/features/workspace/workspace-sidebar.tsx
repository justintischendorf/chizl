import { useQueries } from "@tanstack/react-query";
import {
  ChevronRight,
  CloudDownload,
  FolderOpen,
  FolderPlus,
  GitBranch,
  Plus,
} from "lucide-react";
import { useState } from "react";

import AddExistingRepositoryDialog from "../../components/add-existing-repository-dialog";
import CloneRepositoryDialog from "../../components/clone-repository-dialog";
import CreateNewRepositoryDialog from "../../components/create-new-repository-dialog";
import Button from "../../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "../../components/ui/dropdown-menu";
import Separator from "../../components/ui/separator";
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
import {
  currentBranchQueryFn,
  currentBranchQueryKey,
} from "../../hooks/use-current-branch";
import { RepositoryProps } from "../../lib/repositories";
import { cn } from "../../lib/utils";

export function WorkspaceSidebar({
  repositories,
  selectedRepository,
  onSelect,
}: {
  repositories: RepositoryProps[];
  selectedRepository: RepositoryProps;
  onSelect: (path: string) => void;
}) {
  const currentBranches = useQueries({
    queries: repositories.map((repo) => ({
      queryKey: currentBranchQueryKey(repo.path),
      queryFn: () => currentBranchQueryFn(repo.path),
    })),
  });

  const [isCreateNewRepositoryOpen, setIsCreateNewRepositoryOpen] =
    useState(false);
  const [isAddExistingRepositoryOpen, setIsAddExistingRepositoryOpen] =
    useState(false);
  const [isCloneRepositoryOpen, setIsCloneRepositoryOpen] = useState(false);

  return (
    <Sidebar className="top-13 h-[calc(100svh-3.25rem)]">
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
                onClick={() => onSelect(repo.path)}
                className={cn(
                  "bg-background py-8 pr-4 transition-colors hover:bg-muted",
                  repo.path === selectedRepository.path && "bg-muted",
                )}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary-subdued p-1 text-xxs text-primary-emphasis">
                    {repo.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="truncate text-xs text-foreground">
                      {repo.name}
                    </span>
                    <div className="flex min-w-0 items-center gap-1">
                      <GitBranch className="text-muted-foreground" />
                      <span className="truncate font-mono text-xxs text-muted-foreground">
                        {currentBranches[index]?.data?.name}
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
      <SidebarFooter className="gap-1">
        <span className="px-2 text-xxs text-muted-foreground">
          Committing as
        </span>
        <Button
          type="button"
          aria-label="Change commit identity"
          title="Change commit identity"
          variant={"ghost"}
          className="group/commit h-auto w-full justify-start gap-2.5 px-2 py-2 text-left hover:bg-muted-subdued"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-subdued text-xxs font-medium text-primary-emphasis">
            TU
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-xs text-foreground">Test User</span>
            <span className="truncate font-mono text-xxs text-muted-foreground">
              test@example.com
            </span>
          </span>
          <ChevronRight className="size-3.5 text-muted-foreground opacity-0 transition-all duration-150 ease-in-out group-hover/commit:translate-x-0.5 group-hover/commit:opacity-100 group-focus-visible/commit:opacity-100" />
        </Button>
      </SidebarFooter>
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
    </Sidebar>
  );
}
