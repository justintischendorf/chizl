import { useMutation } from "@tanstack/react-query";
import { open as openFinder } from "@tauri-apps/plugin-dialog";
import { CloudDownload, FolderSearch, Info } from "lucide-react";
import { useState } from "react";

import useErrorToast from "../hooks/use-error-toast";
import { repositoriesQueryKey } from "../hooks/use-repositories";
import { queryClient } from "../lib/query-client";
import {
  addRepository,
  getBaseName,
  isAbsolutePath,
  normalizePath,
  type RepositoryProps,
} from "../lib/repositories";
import { cloneRepositoryFromRemote } from "../lib/tauri";
import { BouncingDots } from "./ui/bouncing-dots";
import Button from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import Input from "./ui/input";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import { toast } from "./ui/toast";

type CloneRepositoryProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  repositories: RepositoryProps[];
};

export default function CloneRepositoryDialog({
  open,
  onOpenChange,
  repositories,
}: CloneRepositoryProps) {
  const [url, setUrl] = useState<string>("");
  const [path, setPath] = useState<string>("");
  const name: string = getBaseName(url.trim()).replace(/\.git$/, "");
  const targetPath: string = `${normalizePath(path.trim())}/${name}`;

  const { showError, errorDialog } = useErrorToast();

  function resetStates() {
    setUrl("");
    setPath("");
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      resetStates();
    }
    onOpenChange(nextOpen);
  }

  async function handleFilePick() {
    const selected = await openFinder({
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
      handleOpenChange(false);
      return queryClient.invalidateQueries({ queryKey: repositoriesQueryKey });
    },
  });

  function handleClone() {
    const isAlreadyAdded = repositories.some(
      (repo) => normalizePath(repo.path) === targetPath,
    );

    if (isAlreadyAdded) {
      handleOpenChange(false);
      toast.add({
        type: "error",
        title: "Repository already exists",
      });
      return;
    }

    clone();
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-120 lg:max-w-140">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleClone();
          }}
          className="flex flex-col gap-4"
        >
          <DialogHeader className="flex flex-row gap-5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-subdued">
              <CloudDownload className="size-5 shrink-0 text-primary-emphasis" />
            </span>
            <div className="flex flex-col gap-1">
              <DialogTitle>Clone a repository</DialogTitle>
              <DialogDescription>
                From GitHub, GitLab or any other Git server.
              </DialogDescription>
            </div>
          </DialogHeader>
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
          <Separator />
          <div className="flex w-full justify-end gap-2">
            <Button
              type="button"
              aria-label="Cancel"
              title="Cancel"
              variant={"outline"}
              size={"sm"}
              onClick={(e) => {
                e.preventDefault();
                handleOpenChange(false);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              aria-label="Clone repository"
              title="Clone repository"
              size={"sm"}
              disabled={isCloning || url.trim() === "" || !isAbsolutePath(path)}
              aria-busy={isCloning}
              className={isCloning ? "disabled:opacity-100" : "text-foreground"}
            >
              {isCloning ? (
                <BouncingDots className="w-8" />
              ) : (
                "Clone repository"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
      {errorDialog}
    </Dialog>
  );
}
