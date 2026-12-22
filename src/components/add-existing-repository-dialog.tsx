import { useMutation } from "@tanstack/react-query";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { open as openFinder } from "@tauri-apps/plugin-dialog";
import { FolderCode, FolderUp, Info } from "lucide-react";
import { useEffect, useState } from "react";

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
import { addExistingRepository } from "../lib/tauri";
import { cn } from "../lib/utils";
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

type AddExistingRepositoryProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  repositories: RepositoryProps[];
};

export default function AddExistingRepositoryDialog({
  open,
  onOpenChange,
  repositories,
}: AddExistingRepositoryProps) {
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [path, setPath] = useState<string>("");
  const name: string = getBaseName(path.trim());

  const { showError, errorDialog } = useErrorToast();

  function resetStates() {
    setPath("");
    setIsDragging(false);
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
      title: "Choose a repository",
    });
    if (selected) {
      setPath(String(selected));
    }
  }

  const { mutate: add, isPending: isAdding } = useMutation({
    mutationFn: async () => {
      const addedPath = await addExistingRepository(path.trim());
      await addRepository({ path: addedPath, name: getBaseName(addedPath) });
    },
    onError: (e) => showError("Failed to add repository", e),
    onSettled: () => {
      handleOpenChange(false);
      return queryClient.invalidateQueries({ queryKey: repositoriesQueryKey });
    },
  });

  function handleAdd() {
    const isAlreadyAdded = repositories.some(
      (repo) => normalizePath(repo.path) === normalizePath(path.trim()),
    );

    if (isAlreadyAdded) {
      handleOpenChange(false);
      toast.add({
        type: "error",
        title: "Repository already exists",
      });
      return;
    }

    add();
  }

  useEffect(() => {
    if (!open) return;

    const unlisten = getCurrentWebview().onDragDropEvent(({ payload }) => {
      if (payload.type === "enter" || payload.type === "over") {
        setIsDragging(true);
      } else if (payload.type === "drop") {
        setIsDragging(false);
        if (payload.paths[0]) setPath(payload.paths[0]);
      } else {
        setIsDragging(false);
      }
    });

    return () => {
      unlisten.then((fn) => fn());
    };
  }, [open]);

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-120 lg:max-w-140">
          <DialogHeader className="flex flex-row gap-5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-subdued">
              <FolderCode className="size-5 shrink-0 text-primary-emphasis" />
            </span>
            <div className="flex flex-col gap-1">
              <DialogTitle>Add an existing repository</DialogTitle>
              <DialogDescription>
                Pick a folder that already uses Git. Nothing in it gets changed.
              </DialogDescription>
            </div>
          </DialogHeader>
          <Separator />
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              handleAdd();
            }}
          >
            <div
              className={cn(
                "flex h-20 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-muted-foreground/30 bg-muted text-xs",
                isDragging && "border-primary bg-primary-subdued/20",
              )}
            >
              <FolderUp className="size-5 text-muted-foreground" />
              <p>
                Drop a folder here or{" "}
                <Button
                  type="button"
                  aria-label="Choose repository"
                  title="Choose repository"
                  variant={"link"}
                  onClick={(e) => {
                    e.preventDefault();
                    handleFilePick();
                  }}
                  className="h-auto p-0 align-baseline text-xs text-primary-emphasis"
                >
                  choose one
                </Button>
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="new-repository-path">Add from</Label>
              <Input
                required
                id="new-repository-path"
                value={path}
                onChange={(e) => {
                  setPath(e.target.value);
                }}
                placeholder="/path/to/repository"
                aria-invalid={path !== "" && !isAbsolutePath(path)}
                aria-describedby="new-repository-path-hint"
              />
              {path !== "" && !isAbsolutePath(path) && (
                <p
                  id="new-repository-path-hint"
                  className="text-xs text-destructive"
                >
                  Please enter an absolute path, e.g. /Users/you/projects.
                </p>
              )}
              {isAbsolutePath(path) && (
                <div className="flex items-start gap-1 contain-inline-size">
                  <Info className="mt-0.5 size-3 shrink-0 text-muted-foreground" />
                  <span
                    id="new-repository-path-hint"
                    className="text-xs text-muted-foreground"
                  >
                    Your repository name will be{" "}
                    <span className="text-foreground">{name}</span>.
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
                aria-label="Add repository"
                title="Add repository"
                size={"sm"}
                disabled={isAdding || !isAbsolutePath(path)}
                aria-busy={isAdding}
                className={
                  isAdding ? "disabled:opacity-100" : "text-foreground"
                }
              >
                {isAdding ? <BouncingDots className="w-8" /> : "Add repository"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      {errorDialog}
    </>
  );
}
