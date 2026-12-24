import { useMutation } from "@tanstack/react-query";
import { GitBranch } from "lucide-react";
import { useState } from "react";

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
import { Label } from "../../components/ui/label";
import { Separator } from "../../components/ui/separator";
import useErrorToast from "../../hooks/use-error-toast";
import { refreshBranches } from "../../lib/refresh-branches";
import { RepositoryProps } from "../../lib/repositories";
import { Branch, renameBranch } from "../../lib/tauri";

type RenameBranchDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRepository: RepositoryProps;
  currentBranch: Branch | null | undefined;
};

export default function RenameBranchDialog({
  open,
  onOpenChange,
  selectedRepository,
  currentBranch,
}: RenameBranchDialogProps) {
  const [name, setName] = useState<string>("");

  const { showError, errorDialog } = useErrorToast();

  function resetStates() {
    setName("");
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      resetStates();
    }
    onOpenChange(nextOpen);
  }

  const { mutate: rename, isPending: isRenaming } = useMutation({
    mutationFn: () =>
      renameBranch(selectedRepository.path, currentBranch!.name, name.trim()),
    onError: (e) => showError("Could not rename branch", e),
    onSettled: () => {
      handleOpenChange(false);
      return refreshBranches(selectedRepository.path);
    },
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-120 lg:max-w-140">
        <DialogHeader className="flex min-w-0 flex-row gap-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-subdued">
            <GitBranch className="size-5 shrink-0 text-primary-emphasis" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <DialogTitle className="flex min-w-0 gap-1">
              <span className="shrink-0">Rename</span>
              <span className="min-w-0 truncate">{currentBranch?.name}</span>
            </DialogTitle>
            <DialogDescription>
              Choose a new name for this branch.
            </DialogDescription>
          </div>
        </DialogHeader>
        <Separator />
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            rename();
          }}
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <Label htmlFor="rename-branch-name">Name</Label>
              <Input
                required
                autoFocus
                id="rename-branch-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                }}
                placeholder="new-branch-name"
              />
            </div>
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
              aria-label="Rename branch"
              title="Rename branch"
              disabled={
                isRenaming ||
                name.trim() === "" ||
                name.trim() === currentBranch?.name
              }
              aria-busy={isRenaming}
              size={"sm"}
              className={
                isRenaming ? "disabled:opacity-100" : "text-foreground"
              }
            >
              {isRenaming ? <BouncingDots className="w-8" /> : "Rename branch"}
            </Button>
          </div>
        </form>
      </DialogContent>
      {errorDialog}
    </Dialog>
  );
}
