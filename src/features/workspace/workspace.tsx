import { useState } from "react";

import { RepositoryProps } from "../../lib/repositories";
import { WorkspaceSidebar } from "./workspace-sidebar";
import WorkspaceSidebarInset from "./workspace-sidebar-inset";

export default function Workspace({
  repositories,
}: {
  repositories: RepositoryProps[];
}) {
  const [selectedPath, setSelectedPath] = useState(repositories[0]?.path);

  const selectedRepository =
    repositories.find((repo) => repo.path === selectedPath) ?? repositories[0];

  return (
    <div className="flex h-[calc(100svh-3.25rem)] w-full">
      <WorkspaceSidebar
        repositories={repositories}
        selectedRepository={selectedRepository}
        onSelect={setSelectedPath}
      />
      <WorkspaceSidebarInset selectedRepository={selectedRepository} />
    </div>
  );
}
