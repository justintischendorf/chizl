import { ArrowDown, ArrowUp, GitBranch, RefreshCw } from "lucide-react";

import { RepositoryProps } from "../lib/repositories";
import Button from "./ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "./ui/combobox";
import { InputGroupAddon } from "./ui/input-group";
import { SidebarInset, SidebarTrigger } from "./ui/sidebar";

export default function WorkspaceSidebarInset({
  selected,
}: {
  selected: RepositoryProps;
}) {
  const branches = [
    "feat/workspace",
    "chore/something-new",
    "fix/some-fixes",
    "ci/update-workflow",
    "style/format-code",
  ];

  return (
    <SidebarInset>
      <div className="flex h-12 shrink-0 items-center justify-between gap-1 border-b border-border bg-foreground/3 pr-2 backdrop-blur-[10px] backdrop-brightness-115 backdrop-saturate-130">
        <div className="flex items-center gap-1">
          <SidebarTrigger className="text-muted-foreground" />
          <div className="flex items-center gap-2">
            <span className="text-xs">{selected.repoName}</span>
            <span className="text-xs text-muted-foreground/50">/</span>
          </div>
          <Combobox items={branches}>
            <ComboboxInput placeholder="Select a branch">
              <InputGroupAddon align="inline-start">
                <GitBranch className="text-primary" />
              </InputGroupAddon>
            </ComboboxInput>
            <ComboboxContent>
              <ComboboxEmpty>No branches found.</ComboboxEmpty>
              <ComboboxList>
                {(item) => (
                  <ComboboxItem key={item} value={item}>
                    <GitBranch className="text-primary" />
                    {item}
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
        </div>
        <div className="flex items-center gap-1">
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
        </div>
      </div>
    </SidebarInset>
  );
}
