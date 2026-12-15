import { RepositoryProps } from "../../lib/repositories";

export default function Workspace({
  repositories,
}: {
  repositories: RepositoryProps[];
}) {
  return (
    <ul>
      {repositories.map((repo) => (
        <li key={repo.repoPath}>{repo.repoName}</li>
      ))}
    </ul>
  );
}
