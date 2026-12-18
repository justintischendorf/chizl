import { GitBranch } from "lucide-react";
import { useState } from "react";

import useRepositoryBranches from "../hooks/use-repository-branches";
import { RepositoryProps } from "../lib/repositories";
import { createNewBranch } from "../lib/tauri";
import ToastDialog from "./toast-dialog";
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
import Separator from "./ui/separator";
import { TextShimmerWave } from "./ui/text-shimmer-wave";
import { toast } from "./ui/toast";

type NewBranchProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRepository: RepositoryProps;
};

export default function NewBranchDialog({
  open,
  onOpenChange,
  selectedRepository,
}: NewBranchProps) {
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const [name, setName] = useState<string>("");
  const [isCreating, setIsCreating] = useState<boolean>(false);

  const errorTitle = "Failed to create new branch";

  const { data: repositoryBranches } = useRepositoryBranches(
    selectedRepository.path,
  );

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setName("");
      setIsCreating(false);
    }
    onOpenChange(nextOpen);
  }

  async function handleCreate() {
    const isAlreadyExisting = repositoryBranches?.some(
      (newName) => newName === name.trim().toLowerCase(),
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
      await createNewBranch(name, selectedRepository.path);
      handleOpenChange(false);
    } catch (e) {
      handleOpenChange(false);
      const id = toast.add({
        type: "error",
        title: errorTitle,
        actionProps: {
          children: "Details",
          onClick() {
            setErrorDetails(String(e));
            toast.close(id);
          },
        },
      });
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
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            aria-label="Create branch"
            title="Create branch"
            disabled={isCreating || name === ""}
            aria-busy={isCreating}
            onClick={() => void handleCreate()}
            className={isCreating ? "disabled:opacity-100" : "text-foreground"}
          >
            {isCreating ? (
              <TextShimmerWave className="text-foreground" duration={1.4}>
                Creating
              </TextShimmerWave>
            ) : (
              "Create branch"
            )}
          </Button>
        </div>
      </DialogContent>
      <ToastDialog
        open={errorDetails !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setErrorDetails(null);
        }}
        details={errorDetails ?? ""}
        title={errorTitle}
      />
    </Dialog>
  );
}
