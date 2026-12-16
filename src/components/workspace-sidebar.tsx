import { ChevronRight, GitBranch, Plus } from "lucide-react";

import { RepositoryProps } from "../lib/repositories";
import { cn } from "../lib/utils";
import Button from "./ui/button";
import Separator from "./ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "./ui/sidebar";

export function WorkspaceSidebar({
  repositories,
  selectedPath,
  onSelect,
}: {
  repositories: RepositoryProps[];
  selectedPath?: string;
  onSelect: (repoPath: string) => void;
}) {
  return (
    <Sidebar className="top-13 h-[calc(100svh-3.25rem)]">
      <SidebarHeader className="h-12 shrink-0 justify-center">
        <SidebarMenu className="flex flex-row">
          <SidebarMenuItem className="flex w-full items-center justify-between">
            <span className="text-xs text-muted-foreground">Repositories</span>
            <Button
              type="button"
              aria-label="Add repository"
              title="Add repository"
              variant={"outline"}
              size={"icon-sm"}
            >
              <Plus className="size-3 text-muted-foreground" />
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {repositories.map((repo) => (
            <SidebarMenuItem key={repo.repoPath}>
              <SidebarMenuButton
                onClick={() => onSelect(repo.repoPath)}
                className={cn(
                  "bg-muted py-8 pr-4 transition-colors hover:bg-muted-subdued",
                  repo.repoPath === selectedPath && "bg-muted-subdued",
                )}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary p-1 text-xxs text-foreground">
                    {repo.repoName.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="truncate text-xs text-foreground">
                      {repo.repoName}
                    </span>
                    <div className="flex min-w-0 items-center gap-1">
                      <GitBranch className="text-muted-foreground" />
                      <span className="truncate font-mono text-xxs text-muted-foreground">
                        feat/workspace-setup-bun-lol-toast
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
      <SidebarRail />
    </Sidebar>
  );
}
