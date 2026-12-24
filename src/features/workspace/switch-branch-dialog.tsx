import { useMutation } from "@tanstack/react-query";
import { ArrowRightLeft, GitBranch } from "lucide-react";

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
import { toast } from "../../components/ui/toast";
import useErrorToast from "../../hooks/use-error-toast";
import { refreshBranches } from "../../lib/refresh-branches";
import { RepositoryProps } from "../../lib/repositories";
import {
  Branch,
  switchBranchBringChanges,
  switchBranchLeaveChanges,
} from "../../lib/tauri";
import { cn } from "../../lib/utils";

type SwitchBranchDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRepository: RepositoryProps;
  currentBranch: Branch | null | undefined;
  targetBranch: string;
};

export default function SwitchBranchDialog({
  open,
  onOpenChange,
  selectedRepository,
  currentBranch,
  targetBranch,
}: SwitchBranchDialogProps) {
  const { showError, errorDialog } = useErrorToast();

  const { mutate: bringChanges, isPending: isBringChangesSwitching } =
    useMutation({
      mutationFn: (branch: string) =>
        switchBranchBringChanges(selectedRepository.path, branch),
      onSuccess: (conflicts) => {
        if (conflicts) {
          toast.add({
            type: "warning",
            title: "Resolve conflicts before committing",
          });
        }
      },
      onError: (e) => showError("Could not switch branch", e),
      onSettled: () => {
        onOpenChange(false);
        return refreshBranches(selectedRepository.path);
      },
    });

  const { mutate: leaveChanges, isPending: isLeaveChangesSwitching } =
    useMutation({
      mutationFn: (branch: string) =>
        switchBranchLeaveChanges(selectedRepository.path, branch),
      onError: (e) => showError("Could not switch branch", e),
      onSettled: () => {
        onOpenChange(false);
        return refreshBranches(selectedRepository.path);
      },
    });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isBringChangesSwitching && !isLeaveChangesSwitching)
          onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-120 lg:max-w-140">
        <DialogHeader className="flex flex-row gap-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-subdued">
            <ArrowRightLeft className="size-5 shrink-0 text-primary-emphasis" />
          </span>
          <div className="flex flex-col gap-1">
            <DialogTitle>Switching branch</DialogTitle>
            <DialogDescription className="max-w-80">
              You have changes on this branch. What would you like to do with
              them?
            </DialogDescription>
          </div>
        </DialogHeader>
        <Separator />
        <div className="flex w-full min-w-0 flex-col gap-2">
          <Button
            type="button"
            aria-label={`Leave my changes on ${currentBranch?.name ?? "this branch"}`}
            title={`Leave my changes on ${currentBranch?.name ?? "this branch"}`}
            variant={"outline"}
            disabled={isBringChangesSwitching || isLeaveChangesSwitching}
            aria-busy={isLeaveChangesSwitching}
            size={"sm"}
            onClick={(e) => {
              e.preventDefault();
              leaveChanges(targetBranch);
            }}
            className={cn(
              "w-full gap-4 px-3",
              isLeaveChangesSwitching
                ? "disabled:opacity-100"
                : "justify-between",
            )}
          >
            {isLeaveChangesSwitching ? (
              <BouncingDots className="w-8" />
            ) : (
              <>
                <span className="shrink-0">Leave my changes on</span>
                <span className="flex min-w-0 items-center gap-1.5 text-primary-emphasis">
                  <GitBranch />
                  <span className="truncate">
                    {currentBranch?.name ?? "this branch"}
                  </span>
                </span>
              </>
            )}
          </Button>
          <Button
            type="button"
            aria-label={`Bring my changes to ${targetBranch}`}
            title={`Bring my changes to ${targetBranch}`}
            variant={"outline"}
            disabled={isBringChangesSwitching || isLeaveChangesSwitching}
            aria-busy={isBringChangesSwitching}
            size={"sm"}
            onClick={(e) => {
              e.preventDefault();
              bringChanges(targetBranch);
            }}
            className={cn(
              "w-full gap-4 px-3",
              isBringChangesSwitching
                ? "disabled:opacity-100"
                : "justify-between",
            )}
          >
            {isBringChangesSwitching ? (
              <BouncingDots className="w-8" />
            ) : (
              <>
                <span className="shrink-0">Bring my changes to</span>
                <span className="flex min-w-0 items-center gap-1.5 text-primary-emphasis">
                  <GitBranch />
                  <span className="truncate">{targetBranch}</span>
                </span>
              </>
            )}
          </Button>
        </div>
      </DialogContent>
      {errorDialog}
    </Dialog>
  );
}
