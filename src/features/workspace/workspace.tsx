import { useState } from "react";

import { WorkspaceSidebar } from "../../components/workspace-sidebar";
import WorkspaceSidebarInset from "../../components/workspace-sidebar-inset";
import { RepositoryProps } from "../../lib/repositories";

export default function Workspace({
  repositories,
}: {
  repositories: RepositoryProps[];
}) {
  const [selectedPath, setSelectedPath] = useState(repositories[0]?.repoPath);
  const selected =
    repositories.find((repo) => repo.repoPath === selectedPath) ??
    repositories[0];

  return (
    <div className="flex h-[calc(100svh-3.25rem)] w-full">
      <WorkspaceSidebar
        repositories={repositories}
        selectedPath={selected?.repoPath}
        onSelect={setSelectedPath}
      />
      <WorkspaceSidebarInset selected={selected} />
    </div>
  );
}
