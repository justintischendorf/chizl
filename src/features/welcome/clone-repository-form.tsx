import { open } from "@tauri-apps/plugin-dialog";
import { FolderSearch } from "lucide-react";
import { useState } from "react";

import { BouncingDots } from "../../components/ui/bouncing-dots";
import Button from "../../components/ui/button";
import Input from "../../components/ui/input";
import { TextShimmerWave } from "../../components/ui/text-shimmer-wave";
import Toast from "../../components/ui/toast";
import { addRepository } from "../../lib/repositories";
import { cloneRepository } from "../../lib/tauri";

export default function CloneRepositoryForm() {
  const [repoUrl, setRepoUrl] = useState<string>("");
  const [clonePath, setClonePath] = useState<string>("");
  const [isRepoCloning, setIsRepoCloning] = useState<boolean>(false);
  const [isRepoCloningError, setIsRepoCloningError] = useState<null | string>(
    null,
  );

  async function handleClone() {
    setIsRepoCloning(true);
    setIsRepoCloningError(null);
    try {
      const repoPath = await cloneRepository(repoUrl, clonePath);

      await addRepository(repoPath);
    } catch (e) {
      setRepoUrl("");
      setClonePath("");
      setIsRepoCloningError(String(e));
    }
    setIsRepoCloning(false);
  }

  async function handleFilePick() {
    const selected = await open({
      directory: true,
      multiple: false,
      title: "Choose where to clone the repository",
    });
    if (selected) {
      setClonePath(String(selected));
    }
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
            required
            id="repo-url"
            placeholder="https://host/owner/repo.git"
            value={repoUrl}
            className="placeholder:font-mono"
            onChange={(e) => setRepoUrl(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1 pt-5">
          <label htmlFor="clone-path" className="text-xs text-foreground">
            Clone into
          </label>
          <div className="flex gap-1">
            <Input
              required
              id="clone-path"
              value={clonePath}
              onChange={(e) => {
                setClonePath(e.target.value);
              }}
              placeholder="~/Developer/repo"
              className="flex-10 placeholder:font-mono"
              aria-describedby="clone-path-hint"
            />
            <Button
              type="button"
              variant={"outline"}
              className="flex-1"
              aria-label="Choose folder"
              title="Choose folder"
              onClick={handleFilePick}
            >
              <FolderSearch />
            </Button>
          </div>
          <p id="clone-path-hint" className="text-xs text-muted-foreground">
            Chizl will create a new folder for the repository here.
          </p>
        </div>
      </div>
      <Button
        type="submit"
        aria-label="Submit"
        title="Clone repository"
        disabled={isRepoCloning || repoUrl.trim() === ""}
        aria-busy={isRepoCloning}
        className={isRepoCloning ? "disabled:opacity-100" : "text-foreground"}
      >
        {isRepoCloning ? (
          <>
            <TextShimmerWave className="text-foreground" duration={1.4}>
              Cloning
            </TextShimmerWave>
            <BouncingDots className="w-6" />
          </>
        ) : (
          "Clone repository"
        )}
      </Button>
      {isRepoCloningError !== null && (
        <Toast variant={"error"} title="Cloning failed">
          {isRepoCloningError}
        </Toast>
      )}
    </form>
  );
}
