export default function Workspace({
  repositories,
}: {
  repositories: string[];
}) {
  return (
    <ul>
      {repositories.map((repo) => (
        <li key={repo}>{repo}</li>
      ))}
    </ul>
  );
}
