import { Rocket } from "lucide-react";
import { useState } from "react";

import { Checkbox } from "../../../components/ui/checkbox";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../components/ui/tabs";
import { WanderingEyes } from "../../../components/ui/wandering-eyes";
import { getFileStatus } from "../../../lib/file-status";
import { RepositoryProps } from "../../../lib/repositories";
import { Branch, ChangedFile } from "../../../lib/tauri";
import { cn } from "../../../lib/utils";
import CommitForm from "./commit-form";

type ChangesPanelProps = {
  selectedRepository: RepositoryProps;
  currentBranch: Branch | null | undefined;
  changedFiles: ChangedFile[] | undefined;
};

export default function ChangesPanel({
  selectedRepository,
  currentBranch,
  changedFiles,
}: ChangesPanelProps) {
  const [toBeCommitted, setToBeCommitted] = useState<ChangedFile[]>(
    changedFiles ?? [],
  );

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

  return (
    <div className="flex min-w-0 flex-1 flex-col justify-between p-2">
      <Tabs defaultValue="changes" className="min-h-0 flex-1">
        <TabsList variant="line">
          <TabsTrigger value="changes">Changes</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        <TabsContent
          value="changes"
          className="flex min-h-0 flex-col gap-1 overflow-y-auto"
        >
          {!!changedFiles?.length && (
            <div className="flex items-center gap-2">
              <Checkbox
                id="select-all"
                aria-label="Select all files"
                checked={selectAll}
                onCheckedChange={handleSelectAll}
              />
              <span className="text-xs font-bold text-muted-foreground">
                {toBeCommitted.length} of {changedFiles?.length} selected
              </span>
            </div>
          )}
          {changedFiles?.length !== 0 ? (
            changedFiles?.map((file) => (
              <div key={file.path} className="shrink-0 truncate">
                <div className="flex items-center gap-2">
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
                      "text-xs",
                      getFileStatus(file.status) === "A"
                        ? "text-positive"
                        : getFileStatus(file.status) === "M"
                          ? "text-warning"
                          : "text-destructive",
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
          <div className="flex h-full w-full items-center justify-center gap-2">
            <span className="text-xs text-muted-foreground">Coming soon.</span>
            <Rocket className="size-5 text-muted-foreground" />
          </div>
        </TabsContent>
      </Tabs>
      <CommitForm
        selectedRepository={selectedRepository}
        currentBranch={currentBranch}
        toBeCommitted={toBeCommitted}
      />
    </div>
  );
}
