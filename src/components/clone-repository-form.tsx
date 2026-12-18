import { open } from "@tauri-apps/plugin-dialog";
import { FolderSearch, Info } from "lucide-react";
import { useState } from "react";

import { repositoriesQueryKey } from "../hooks/use-repositories";
import { queryClient } from "../lib/query-client";
import {
  addRepository,
  getBaseName,
  normalizePath,
  type RepositoryProps,
} from "../lib/repositories";
import { cloneRepositoryFromRemote } from "../lib/tauri";
import { cn } from "../lib/utils";
import { BouncingDots } from "./ui/bouncing-dots";
import Button from "./ui/button";
import Input from "./ui/input";
import { Label } from "./ui/label";
import { TextShimmerWave } from "./ui/text-shimmer-wave";
import Toast from "./ui/toast";

type CloneRepositoryFormProps = {
  repositories: RepositoryProps[];
  classname?: string;
};

export default function CloneRepositoryForm({
  repositories,
  classname,
}: CloneRepositoryFormProps) {
  const [url, setUrl] = useState<string>("");
  const [path, setPath] = useState<string>("");
  const [isCloning, setIsCloning] = useState<boolean>(false);
  const [isCloningError, setIsCloningError] = useState<null | string>(null);
  const [errorKey, setErrorKey] = useState<number>(0);
  const name = getBaseName(url.trim()).replace(/\.git$/, "");
  const targetPath = `${normalizePath(path)}/${name}`;

  function showError(message: string) {
    setIsCloningError(message);
    setErrorKey((key) => key + 1);
  }

  async function handleClone() {
    if (name === "") {
      showError("Could not read a repository name from this URL");
      return;
    }

    const isAlreadyAdded = repositories.some(
      (repo) => normalizePath(repo.path) === targetPath,
    );
    if (isAlreadyAdded) {
      showError("Repository already exists");
      return;
    }

    setIsCloning(true);
    setIsCloningError(null);
    try {
      const clonedPath = await cloneRepositoryFromRemote(url, targetPath);
      await addRepository({ path: clonedPath, name });
      await queryClient.invalidateQueries({ queryKey: repositoriesQueryKey });
      setUrl("");
      setPath("");
    } catch (e) {
      showError(String(e));
    } finally {
      setIsCloning(false);
    }
  }

  async function handleFilePick() {
    const selected = await open({
      directory: true,
      multiple: false,
      title: "Choose where to clone the repository",
    });
    if (selected) {
      setPath(String(selected));
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleClone();
      }}
      className={cn(
        "flex flex-1 flex-col justify-between rounded-xl border border-border bg-muted p-5",
        classname,
      )}
    >
      <div>
        <div>
          <h1 className="text-xl font-semibold">Clone a repository</h1>
          <p className="text-sm text-muted-foreground">
            From GitHub, GitLab or any other Git server.
          </p>
        </div>
        <div className="flex flex-col gap-1 pt-5">
          <Label htmlFor="repo-url">Repository URL</Label>
          <Input
            required
            id="repo-url"
            placeholder="https://host/owner/repo.git"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1 pt-5">
          <Label htmlFor="clone-path">Clone into</Label>
          <div className="flex gap-1">
            <Input
              required
              id="clone-path"
              value={path}
              onChange={(e) => {
                setPath(e.target.value);
              }}
              placeholder="/path/to/projects"
              className="flex-10"
              aria-describedby="clone-path-hint"
            />
            <Button
              type="button"
              aria-label="Choose folder"
              title="Choose folder"
              variant={"outline"}
              size={"sm"}
              onClick={handleFilePick}
            >
              <FolderSearch />
            </Button>
          </div>
          {path !== "" && (
            <div className="flex items-start gap-1 contain-inline-size">
              <Info className="mt-0.5 size-3 shrink-0 text-muted-foreground" />
              <span
                id="clone-path-hint"
                className="min-w-0 text-xs wrap-anywhere text-muted-foreground"
              >
                {name ? (
                  <>
                    Will be cloned into{" "}
                    <span className="text-foreground">{targetPath}</span>.
                  </>
                ) : (
                  "Chizl will create a new folder for the repository here."
                )}
              </span>
            </div>
          )}
        </div>
      </div>
      <Button
        type="submit"
        aria-label="Clone repository"
        title="Clone repository"
        disabled={isCloning || url.trim() === "" || path.trim() === ""}
        aria-busy={isCloning}
        className={isCloning ? "disabled:opacity-100" : "text-foreground"}
      >
        {isCloning ? (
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
      {isCloningError !== null && (
        <Toast
          key={errorKey}
          variant={"error"}
          title="Cloning repository failed"
        >
          {isCloningError}
        </Toast>
      )}
    </form>
  );
}
