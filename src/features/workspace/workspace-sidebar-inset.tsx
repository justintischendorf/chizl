import { ArrowDown, ArrowUp, GitBranch, RefreshCw } from "lucide-react";
import { useEffect } from "react";

import Button from "../../components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../../components/ui/combobox";
import { InputGroupAddon } from "../../components/ui/input-group";
import { SidebarInset, SidebarTrigger } from "../../components/ui/sidebar";
import { Skeleton } from "../../components/ui/skeleton";
import { toast } from "../../components/ui/toast";
import useRepositoryBranches from "../../hooks/use-repository-branches";
import { RepositoryProps } from "../../lib/repositories";
import { Branch } from "../../lib/tauri";

export default function WorkspaceSidebarInset({
  selected,
}: {
  selected: RepositoryProps;
}) {
  const { branches, current, isLoading, isSwitching, error, switchBranch } =
    useRepositoryBranches(selected.path);

  useEffect(() => {
    if (error === null) return;
    toast.add({
      type: "error",
      title: "Could not switch branch",
      description: error,
    });
  }, [error]);

  const branchList = [
    ...new Set(branches.map((b) => b.name.replace(/^origin\//, ""))),
  ];

  const getBranchByName = (name: string): Branch | undefined =>
    branches.find((b) => b.isLocal && b.name === name) ??
    branches.find((b) => !b.isLocal && b.name === `origin/${name}`);

  return (
    <SidebarInset>
      <div className="flex h-12 shrink-0 items-center justify-between gap-1 border-b border-border bg-foreground/3 pr-4 pl-2 backdrop-blur-[10px] backdrop-brightness-115 backdrop-saturate-130">
        <div className="flex items-center gap-1">
          <SidebarTrigger className="text-muted-foreground" />
          <div className="flex items-center gap-2">
            <span className="text-xs">{selected.name}</span>
            <span className="text-xs text-muted-foreground/50">/</span>
          </div>
          {isLoading ? (
            <Skeleton className="h-7 w-60" />
          ) : (
            <Combobox
              items={branchList}
              value={current?.name ?? null}
              onValueChange={(value) => {
                const target = value ? getBranchByName(value) : undefined;
                if (target && !target.isCurrent) void switchBranch(target);
              }}
            >
              <ComboboxInput
                placeholder="Select a branch"
                disabled={isSwitching}
              >
                <InputGroupAddon align="inline-start">
                  <GitBranch className="text-primary" />
                </InputGroupAddon>
              </ComboboxInput>
              <ComboboxContent>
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
                  className="w-full"
                >
                  Create new branch
                </Button>
              </ComboboxContent>
            </Combobox>
          )}
        </div>
        <div className="flex items-center gap-1">
          {isLoading ? (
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
              >
                <RefreshCw />
                <span className="text-xxs">Fetch</span>
              </Button>
              <Button
                type="button"
                aria-label="Pull"
                title="Pull"
                disabled={true}
                variant={"outline"}
                size={"sm"}
              >
                <ArrowDown />
                <span className="text-xxs">Pull</span>
              </Button>
              {current?.isLocal ? (
                <Button
                  type="button"
                  aria-label="Publish"
                  title="Publish"
                  variant={"default"}
                  size={"sm"}
                >
                  <ArrowUp />
                  <span className="text-xxs">Publish</span>
                </Button>
              ) : (
                <Button
                  type="button"
                  aria-label="Push"
                  title="Push"
                  variant={"default"}
                  size={"sm"}
                >
                  <ArrowUp />
                  <span className="text-xxs">Push 2</span>
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </SidebarInset>
  );
}
