import { getCurrentWebview } from "@tauri-apps/api/webview";
import { open as openFinder } from "@tauri-apps/plugin-dialog";
import { FolderCode, FolderUp, Info } from "lucide-react";
import { useEffect, useState } from "react";

import { BouncingDots } from "../../components/ui/bouncing-dots";
import Button from "../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import Input from "../../components/ui/input";
import Separator from "../../components/ui/separator";
import { TextShimmerWave } from "../../components/ui/text-shimmer-wave";
import Toast from "../../components/ui/toast";
import { expandHomeDir, trimTrailingSeparators } from "../../lib/paths";
import { addRepository } from "../../lib/repositories";
import { addExistingRepository } from "../../lib/tauri";
import { cn } from "../../lib/utils";

type AddExistingRepositoryProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  repositories: string[];
};

export default function AddExistingRepositoryDialog({
  open,
  onOpenChange,
  repositories,
}: AddExistingRepositoryProps) {
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isCloning, setIsCloning] = useState<boolean>(false);
  const [isCloningError, setIsCloningError] = useState<null | string>(null);
  const [errorKey, setErrorKey] = useState<number>(0);
  const [path, setPath] = useState<string>("");
  const normalizedPath = trimTrailingSeparators(path);
  const repoName = normalizedPath.split(/[\\/]/).at(-1) ?? "";

  function showError(message: string) {
    setIsCloningError(message);
    setErrorKey((key) => key + 1);
  }

  async function handleClone() {
    const resolvedPath = await expandHomeDir(normalizedPath);
    const isAlreadyAdded = repositories.some(
      (repo) => trimTrailingSeparators(repo) === resolvedPath,
    );
    if (isAlreadyAdded) {
      showError("Repository already added");
      return;
    }

    setIsCloning(true);
    setIsCloningError(null);
    try {
      const repoPath = await addExistingRepository(resolvedPath);
      await addRepository(repoPath);
    } catch (e) {
      setPath("");
      handleOpenChange(false);
      showError(String(e));
    }
    setIsCloning(false);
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

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setPath("");
      setIsDragging(false);
    }
    onOpenChange(nextOpen);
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
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-120 lg:max-w-140">
        <DialogHeader className="flex flex-row gap-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-subdued">
            <FolderCode className="size-5 shrink-0 text-primary" />
          </span>
          <div className="flex flex-col gap-1">
            <DialogTitle>Add an existing repository</DialogTitle>
            <DialogDescription>
              Pick a folder that already uses Git. Nothing in it gets changed.
            </DialogDescription>
          </div>
        </DialogHeader>
        <Separator />
        <div
          className={cn(
            "flex h-20 w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-muted-foreground/30 bg-muted/20 text-xs",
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
              onClick={handleFilePick}
              className="translate-y-[0.5px] p-0 text-xs text-primary"
            >
              choose one
            </Button>
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="repository-path" className="text-xs text-foreground">
            Add from
          </label>
          <Input
            required
            id="repository-path"
            value={path}
            onChange={(e) => {
              setPath(e.target.value);
            }}
            placeholder="~/Developer/repo"
            className="font-mono"
            aria-describedby="repository-path-hint"
          />
          {path !== "" && (
            <div className="flex items-center gap-1">
              <Info className="size-3 shrink-0 text-warning" />
              <span className="text-xs text-muted-foreground">
                Your repository name will be{" "}
                <span className="text-foreground">{repoName}</span>.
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
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            aria-label="Add repository"
            title="Add repository"
            disabled={isCloning || path === ""}
            aria-busy={isCloning}
            onClick={handleClone}
            className={isCloning ? "disabled:opacity-100" : "text-foreground"}
          >
            {isCloning ? (
              <>
                <TextShimmerWave className="text-foreground" duration={1.4}>
                  Adding
                </TextShimmerWave>
                <BouncingDots className="w-6" />
              </>
            ) : (
              "Add repository"
            )}
          </Button>
        </div>
      </DialogContent>
      {isCloningError !== null && (
        <Toast key={errorKey} variant={"error"} title="Adding failed">
          {isCloningError}
        </Toast>
      )}
    </Dialog>
  );
}
