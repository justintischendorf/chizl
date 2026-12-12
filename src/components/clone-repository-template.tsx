import { FolderSearch } from "lucide-react";
import { useState } from "react";

import Button from "./ui/button";
import Input from "./ui/input";

export default function CloneRepositoryTemplate() {
  const [repoUrl, setRepoUrl] = useState("");
  const [clonePath, setClonePath] = useState("");

  function handleClone() {
    // TODO: start the clone
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleClone();
      }}
      className="flex flex-1 flex-col justify-between rounded-xl border border-border bg-muted p-5"
    >
      <div>
        <div>
          <h1 className="text-xl font-semibold">Clone a repository</h1>
          <p className="text-sm text-muted-foreground">
            From GitHub, GitLab or any other Git server.
          </p>
        </div>
        <div className="flex flex-col gap-1 pt-5">
          <label htmlFor="repo-url" className="text-xs text-foreground">
            Repository URL
          </label>
          <Input
            id="repo-url"
            placeholder="https://host/owner/repo.git"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1 pt-5">
          <label htmlFor="clone-path" className="text-xs text-foreground">
            Clone into
          </label>
          <div className="flex gap-1">
            <Input
              id="clone-path"
              value={clonePath}
              onChange={(e) => {
                setClonePath(e.target.value);
              }}
              placeholder="~/Developer/repo"
              className="flex-10"
              aria-describedby="clone-path-hint"
            />
            <Button
              variant={"outline"}
              className="flex-1"
              aria-label="Choose folder"
              title="Choose folder"
            >
              <FolderSearch />
            </Button>
          </div>
          <p id="clone-path-hint" className="text-xs text-muted-foreground">
            Chizl will create a new folder for the repository here.
          </p>
        </div>
      </div>
      <Button type="submit" disabled={repoUrl.trim() === ""}>
        Clone repository
      </Button>
    </form>
  );
}
