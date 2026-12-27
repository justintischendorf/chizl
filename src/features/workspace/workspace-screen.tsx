import { useEffect, useState } from "react";

import { SidebarInset } from "../../components/ui/sidebar";
import useChangedFiles from "../../hooks/use-changed-files";
import useCurrentBranch from "../../hooks/use-current-branch";
import useCurrentBranches from "../../hooks/use-current-branches";
import useCurrentProfile from "../../hooks/use-current-profile";
import useErrorToast from "../../hooks/use-error-toast";
import useFileDiff from "../../hooks/use-file-diff";
import useHasOrigin from "../../hooks/use-has-origin";
import useProfiles from "../../hooks/use-profiles";
import useRepositoryBranches from "../../hooks/use-repository-branches";
import useStash from "../../hooks/use-stash";
import { RepositoryProps } from "../../lib/repositories";
import ChangesPanel, { ChangesPanelTab } from "./changes/changes-panel";
import DiffPanel from "./changes/diff-panel";
import WorkspaceHeader from "./workspace-header";
import WorkspaceSidebar from "./workspace-sidebar";

export default function WorkspaceScreen({
  repositories,
}: {
  repositories: RepositoryProps[];
}) {
  const [selectedPath, setSelectedPath] = useState<string>(
    repositories[0]?.path,
  );
  const selectedRepository =
    repositories.find((repo) => repo.path === selectedPath) ?? repositories[0];
  const repositoryPath = selectedRepository?.path;

  const { showError, errorDialog } = useErrorToast();

  const { data: currentBranch, error: currentBranchError } =
    useCurrentBranch(repositoryPath);

  const { data: repositoryBranches, error: repositoryBranchesError } =
    useRepositoryBranches(repositoryPath);

  const { data: currentBranches, error: currentBranchesError } =
    useCurrentBranches(repositories);

  const { data: changedFiles, error: changedFilesError } =
    useChangedFiles(repositoryPath);

  const { data: hasOrigin, error: hasOriginError } =
    useHasOrigin(repositoryPath);

  const { data: stashedFiles, error: stashError } = useStash(
    repositoryPath,
    currentBranch?.name,
  );

  const { data: profiles, error: profilesError } = useProfiles();

  const { data: currentProfile, error: currentProfileError } =
    useCurrentProfile();

  const [activeTab, setActiveTab] = useState<ChangesPanelTab>("changes");
  const [selectedFile, setSelectedFile] = useState<string>("");

  const isStashTab = activeTab === "stash";
  const tabFiles =
    activeTab === "changes"
      ? changedFiles
      : isStashTab
        ? stashedFiles
        : undefined;

  const activeFile = tabFiles?.some((file) => file.path === selectedFile)
    ? selectedFile
    : (tabFiles?.[0]?.path ?? "");

  const { data: fileDiff, error: fileDiffError } = useFileDiff(
    repositoryPath,
    activeFile,
    currentBranch?.name,
    isStashTab,
  );

  useEffect(() => {
    if (currentBranchError) {
      showError("Could not load current branch", currentBranchError);
    }
    if (repositoryBranchesError) {
      showError("Could not load branches", repositoryBranchesError);
    }
    if (currentBranchesError) {
      showError("Could not load current branches", currentBranchesError);
    }
    if (changedFilesError) {
      showError("Could not load changed files", changedFilesError);
    }
    if (hasOriginError) {
      showError("Could not check origin", hasOriginError);
    }
    if (stashError) {
      showError("Could not load stash", stashError);
    }
    if (profilesError) {
      showError("Could not load profiles", profilesError);
    }
    if (currentProfileError) {
      showError("Could not load current profiles", currentProfileError);
    }
    if (fileDiffError) {
      showError("Could not load file diff", fileDiffError);
    }
  }, [
    currentBranchError,
    repositoryBranchesError,
    currentBranchesError,
    changedFilesError,
    showError,
    hasOriginError,
    stashError,
    profilesError,
    currentProfileError,
    fileDiffError,
  ]);

  return (
    <div className="flex h-full w-full">
      <WorkspaceSidebar
        repositories={repositories}
        selectedRepository={selectedRepository}
        currentBranches={currentBranches}
        profiles={profiles}
        currentProfile={currentProfile}
        onSelect={setSelectedPath}
      />
      <SidebarInset className="flex min-h-0 min-w-0 flex-col gap-2 py-2 pr-2">
        <WorkspaceHeader
          selectedRepository={selectedRepository}
          currentBranch={currentBranch}
          changedFiles={changedFiles}
          repositoryBranches={repositoryBranches}
          hasOrigin={hasOrigin}
        />
        <div className="flex min-h-0 flex-1 gap-2">
          <ChangesPanel
            selectedRepository={selectedRepository}
            currentBranch={currentBranch}
            changedFiles={changedFiles}
            stashedFiles={stashedFiles}
            activeTab={activeTab}
            activeFile={activeFile}
            onActiveTabChange={setActiveTab}
            onSelectedFileChange={setSelectedFile}
          />
          {fileDiff && (
            <DiffPanel fileDiff={fileDiff} activeFile={activeFile} />
          )}
        </div>
      </SidebarInset>
      {errorDialog}
    </div>
  );
}
