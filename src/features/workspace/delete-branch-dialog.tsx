import { useMutation } from "@tanstack/react-query";
import { GitBranch } from "lucide-react";

import { BouncingDots } from "../../components/ui/bouncing-dots";
import Button from "../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Separator } from "../../components/ui/separator";
import useErrorToast from "../../hooks/use-error-toast";
import { refreshBranches } from "../../lib/refresh-branches";
import { RepositoryProps } from "../../lib/repositories";
import { Branch, deleteBranch } from "../../lib/tauri";

type DeleteBranchDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRepository: RepositoryProps;
  currentBranch: Branch | null | undefined;
};

export default function DeleteBranchDialog({
  open,
  onOpenChange,
  selectedRepository,
  currentBranch,
}: DeleteBranchDialogProps) {
  const { showError, errorDialog } = useErrorToast();

  const { mutate: del, isPending: isDeleting } = useMutation({
    mutationFn: () =>
      deleteBranch(
        selectedRepository.path,
        currentBranch!.name,
        !!currentBranch?.upstream,
      ),
    onError: (e) => showError("Could not delete branch", e),
    onSettled: () => {
      onOpenChange(false);
      return refreshBranches(selectedRepository.path);
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-120 lg:max-w-140">
        <DialogHeader className="flex min-w-0 flex-row gap-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-subdued">
            <GitBranch className="size-5 shrink-0 text-primary-emphasis" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <DialogTitle className="flex min-w-0 gap-1">
              <span className="shrink-0">Delete</span>
              <span className="min-w-0 truncate">{currentBranch?.name}</span>
              <span className="-ml-1 shrink-0">?</span>
            </DialogTitle>
            <DialogDescription>
              {currentBranch?.upstream
                ? "This can't be undone. The branch will also be deleted on the remote."
                : "This can't be undone. Commits that only exist on this branch will be lost."}
            </DialogDescription>
          </div>
        </DialogHeader>
        <Separator />
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            del();
          }}
        >
          <div className="flex w-full justify-end gap-2">
            <Button
              type="button"
              aria-label="Cancel"
              title="Cancel"
              variant={"outline"}
              size={"sm"}
              onClick={(e) => {
                e.preventDefault();
                onOpenChange(false);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              aria-label="Delete branch"
              title="Delete branch"
              disabled={isDeleting}
              aria-busy={isDeleting}
              variant={"destructive"}
              size={"sm"}
              className={
                isDeleting ? "disabled:opacity-100" : "text-foreground"
              }
            >
              {isDeleting ? <BouncingDots className="w-8" /> : "Delete branch"}
            </Button>
          </div>
        </form>
      </DialogContent>
      {errorDialog}
    </Dialog>
  );
}
