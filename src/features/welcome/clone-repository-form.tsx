import { useMutation } from "@tanstack/react-query";
import { open } from "@tauri-apps/plugin-dialog";
import { CloudDownload, FolderSearch, Info } from "lucide-react";
import { useState } from "react";

import { BouncingDots } from "../../components/ui/bouncing-dots";
import Button from "../../components/ui/button";
import Input from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Separator } from "../../components/ui/separator";
import { toast } from "../../components/ui/toast";
import useErrorToast from "../../hooks/use-error-toast";
import { repositoriesQueryKey } from "../../hooks/use-repositories";
import { queryClient } from "../../lib/query-client";
import {
  addRepository,
  getBaseName,
  isAbsolutePath,
  normalizePath,
  type RepositoryProps,
} from "../../lib/repositories";
import { cloneRepositoryFromRemote } from "../../lib/tauri";
import { cn } from "../../lib/utils";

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
  const name: string = getBaseName(url.trim()).replace(/\.git$/, "");
  const targetPath: string = `${normalizePath(path.trim())}/${name}`;

  const { showError, errorDialog } = useErrorToast();

  function resetStates() {
    setUrl("");
    setPath("");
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

  const { mutate: clone, isPending: isCloning } = useMutation({
    mutationFn: async () => {
      const clonedPath = await cloneRepositoryFromRemote(
        url.trim(),
        targetPath,
      );
      await addRepository({ path: clonedPath, name });
    },
    onError: (e) => showError("Failed to clone repository", e),
    onSettled: () => {
      resetStates();
      return queryClient.invalidateQueries({ queryKey: repositoriesQueryKey });
    },
  });

  function handleClone() {
    const isAlreadyAdded = repositories.some(
      (repo) => normalizePath(repo.path) === targetPath,
    );

    if (isAlreadyAdded) {
      resetStates();
      toast.add({
        type: "error",
        title: "Repository already exists",
      });
      return;
    }

    clone();
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleClone();
      }}
      className={cn(
        "flex flex-1 flex-col justify-between gap-4 rounded-xl border border-border bg-muted p-5",
        classname,
      )}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-row gap-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-subdued">
            <CloudDownload className="size-5 shrink-0 text-primary-emphasis" />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="font-heading text-base leading-none font-medium">
              Clone a repository
            </h2>
            <p className="text-sm text-muted-foreground">
              From GitHub, GitLab or any other Git server.
            </p>
          </div>
        </div>
        <Separator />
        <div className="flex flex-col gap-1">
          <Label htmlFor="repo-url">Repository URL</Label>
          <Input
            required
            id="repo-url"
            placeholder="https://host/owner/repo.git"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1">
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
              aria-invalid={path !== "" && !isAbsolutePath(path)}
              aria-describedby="clone-path-hint"
            />
            <Button
              type="button"
              aria-label="Choose folder"
              title="Choose folder"
              variant={"outline"}
              size={"sm"}
              onClick={(e) => {
                e.preventDefault();
                handleFilePick();
              }}
            >
              <FolderSearch />
            </Button>
          </div>
          {path !== "" && !isAbsolutePath(path) && (
            <p id="clone-path-hint" className="text-xs text-destructive">
              Please enter an absolute path, e.g. /Users/you/projects.
            </p>
          )}
          {isAbsolutePath(path) && (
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
      <div className="flex flex-col gap-4">
        <Separator />
        <div className="flex w-full justify-end gap-2">
          <Button
            type="submit"
            aria-label="Clone repository"
            title="Clone repository"
            size={"sm"}
            disabled={isCloning || url.trim() === "" || !isAbsolutePath(path)}
            aria-busy={isCloning}
            className={isCloning ? "disabled:opacity-100" : "text-foreground"}
          >
            {isCloning ? <BouncingDots className="w-8" /> : "Clone repository"}
          </Button>
        </div>
      </div>
      {errorDialog}
    </form>
  );
}
