import { GitBranch } from "lucide-react";
import { useState } from "react";

import useErrorToast from "../hooks/use-error-toast";
import { refreshBranches } from "../lib/refresh-branches";
import { RepositoryProps } from "../lib/repositories";
import { createNewBranch } from "../lib/tauri";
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

type NewBranchProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRepository: RepositoryProps;
  repositoryBranches: string[] | undefined;
};

export default function NewBranchDialog({
  open,
  onOpenChange,
  selectedRepository,
  repositoryBranches,
}: NewBranchProps) {
  const [name, setName] = useState<string>("");
  const [isCreating, setIsCreating] = useState<boolean>(false);

  const { showError, errorDialog } = useErrorToast();

  function resetStates() {
    setName("");
    setIsCreating(false);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      resetStates();
    }
    onOpenChange(nextOpen);
  }

  async function handleCreate() {
    const isAlreadyExisting = repositoryBranches?.some(
      (newName) => newName.trim().toLowerCase() === name.trim().toLowerCase(),
    );

    if (isAlreadyExisting) {
      handleOpenChange(false);
      toast.add({
        type: "error",
        title: "Branch already exists",
      });
      return;
    }

    try {
      setIsCreating(true);
      await createNewBranch(name.trim(), selectedRepository.path);
      await refreshBranches(selectedRepository.path);
      handleOpenChange(false);
    } catch (e) {
      handleOpenChange(false);
      showError("Failed to create new branch", e);
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-120 lg:max-w-140">
        <DialogHeader className="flex flex-row gap-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-subdued">
            <GitBranch className="size-5 shrink-0 text-primary-emphasis" />
          </span>
          <div className="flex flex-col gap-1">
            <DialogTitle>Create a new branch</DialogTitle>
            <DialogDescription>Give your branch a name</DialogDescription>
          </div>
        </DialogHeader>
        <Separator />
        <form
          className="flex flex-col gap-1"
          onSubmit={(e) => {
            e.preventDefault();
            void handleCreate();
          }}
        >
          <Label htmlFor="new-branch-name">Name</Label>
          <Input
            required
            autoFocus
            id="new-branch-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
            }}
            placeholder="feat/my-next-feature"
            aria-describedby="new-branch-name-hint"
          />
        </form>
        <Separator />
        <div className="flex w-full justify-end gap-2">
          <Button
            type="button"
            aria-label="Cancel"
            title="Cancel"
            variant={"outline"}
            onClick={(e) => {
              e.preventDefault();
              handleOpenChange(false);
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            aria-label="Create branch"
            title="Create branch"
            disabled={isCreating || name.trim() === ""}
            aria-busy={isCreating}
            onClick={(e) => {
              e.preventDefault();
              handleCreate();
            }}
            className={isCreating ? "disabled:opacity-100" : "text-foreground"}
          >
            {isCreating ? <BouncingDots className="w-8" /> : "Create branch"}
          </Button>
        </div>
      </DialogContent>
      {errorDialog}
    </Dialog>
  );
}
