import { Rocket } from "lucide-react";
import { useState } from "react";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../components/ui/tabs";
import { RepositoryProps } from "../../../lib/repositories";
import { Branch, ChangedFile, StashedFile } from "../../../lib/tauri";
import CommitForm from "./commit-form";
import ChangesTab from "./tabs/changes-tab";
import StashTab from "./tabs/stash-tab";

type ChangesPanelProps = {
  selectedRepository: RepositoryProps;
  currentBranch: Branch | null | undefined;
  changedFiles: ChangedFile[] | undefined;
  stashedFiles: StashedFile[] | undefined;
  activeFile: string;
  onSelectedFileChange: (file: string) => void;
};

export default function ChangesPanel({
  selectedRepository,
  currentBranch,
  changedFiles,
  stashedFiles,
  activeFile,
  onSelectedFileChange,
}: ChangesPanelProps) {
  const [toBeCommitted, setToBeCommitted] = useState<ChangedFile[]>(
    changedFiles ?? [],
  );

  const [preLoadedFiles, setPreLoadedFiles] = useState(changedFiles);
  if (changedFiles !== preLoadedFiles) {
    setPreLoadedFiles(changedFiles);
    setToBeCommitted(changedFiles ?? []);
  }

  return (
    <div className="flex min-w-0 flex-2 flex-col justify-between">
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
          <ChangesTab
            selectedRepository={selectedRepository}
            changedFiles={changedFiles}
            toBeCommitted={toBeCommitted}
            activeFile={activeFile}
            onToBeCommittedChange={setToBeCommitted}
            onSelectedFileChange={onSelectedFileChange}
          />
        </TabsContent>
        <TabsContent value="history">
          <div className="flex h-full w-full items-center justify-center gap-1">
            <span className="text-xs text-muted-foreground">
              History coming soon.
            </span>
            <Rocket className="size-5 text-muted-foreground" />
          </div>
        </TabsContent>
        <TabsContent
          value="stash"
          className="mt-1 flex min-h-0 flex-col gap-1 overflow-y-auto"
        >
          <StashTab
            selectedRepository={selectedRepository}
            currentBranch={currentBranch}
            stashedFiles={stashedFiles}
          />
        </TabsContent>
      </Tabs>
      {changedFiles && changedFiles?.length !== 0 && (
        <CommitForm
          selectedRepository={selectedRepository}
          currentBranch={currentBranch}
          toBeCommitted={toBeCommitted}
        />
      )}
    </div>
  );
}
