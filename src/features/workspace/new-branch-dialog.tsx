import { useMutation } from "@tanstack/react-query";
import { GitBranch } from "lucide-react";
import { useState } from "react";

import { BouncingDots } from "../../components/ui/bouncing-dots";
import Button from "../../components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../../components/ui/combobox";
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
import { toast } from "../../components/ui/toast";
import useErrorToast from "../../hooks/use-error-toast";
import { refreshBranches } from "../../lib/refresh-branches";
import { RepositoryProps } from "../../lib/repositories";
import { createNewBranch } from "../../lib/tauri";

type NewBranchDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRepository: RepositoryProps;
  repositoryBranches: string[] | undefined;
  currentBranch: string | undefined;
};

export default function NewBranchDialog({
  open,
  onOpenChange,
  selectedRepository,
  repositoryBranches,
  currentBranch,
}: NewBranchDialogProps) {
  const [name, setName] = useState<string>("");
  const [base, setBase] = useState<string | null>(null);
  const [popupContainer, setPopupContainer] = useState<HTMLDivElement | null>(
    null,
  );
  const isAlreadyExisting = !!repositoryBranches?.some(
    (branch) => branch.toLowerCase() === name.trim().toLowerCase(),
  );

  const { showError, errorDialog } = useErrorToast();

  function resetStates() {
    setName("");
    setBase(null);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      resetStates();
    }
    onOpenChange(nextOpen);
  }

  const { mutate: create, isPending: isCreating } = useMutation({
    mutationFn: () =>
      createNewBranch(
        selectedRepository.path,
        name.trim(),
        base ?? currentBranch ?? "",
      ),
    onError: (e) => showError("Failed to create new branch", e),
    onSettled: () => {
      handleOpenChange(false);
      return refreshBranches(selectedRepository.path);
    },
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-120 lg:max-w-140">
        <div ref={setPopupContainer} className="absolute" />
        <DialogHeader className="flex flex-row gap-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-subdued">
            <GitBranch className="size-5 shrink-0 text-primary-emphasis" />
          </span>
          <div className="flex flex-col gap-1">
            <DialogTitle>Create a new branch</DialogTitle>
            <DialogDescription>
              Give your branch a name and choose it's base
            </DialogDescription>
          </div>
        </DialogHeader>
        <Separator />
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (isAlreadyExisting) {
              handleOpenChange(false);
              toast.add({ type: "error", title: "Branch already exists" });
              return;
            }
            create();
          }}
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <Label htmlFor="base-branch">Base</Label>
              <Combobox
                items={repositoryBranches}
                value={base ?? currentBranch ?? null}
                onValueChange={setBase}
              >
                <ComboboxInput id="base-branch" className="w-full" />
                <ComboboxContent container={popupContainer}>
                  <ComboboxEmpty>No branches found.</ComboboxEmpty>
                  <ComboboxList>
                    {(branch: string) => (
                      <ComboboxItem key={branch} value={branch}>
                        {branch}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>
            <div className="flex flex-col gap-1">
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
              aria-label="Create branch"
              title="Create branch"
              disabled={
                isCreating || name.trim() === "" || !(base ?? currentBranch)
              }
              aria-busy={isCreating}
              size={"sm"}
              className={
                isCreating ? "disabled:opacity-100" : "text-foreground"
              }
            >
              {isCreating ? <BouncingDots className="w-8" /> : "Create branch"}
            </Button>
          </div>
        </form>
      </DialogContent>
      {errorDialog}
    </Dialog>
  );
}
