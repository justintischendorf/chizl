import { CloudUpload, Info } from "lucide-react";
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
import { hasOriginQueryKey } from "../../hooks/use-has-origin";
import { queryClient } from "../../lib/query-client";
import { RepositoryProps } from "../../lib/repositories";
import { publishRepository } from "../../lib/tauri";

type PublishRepositoryDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRepository: RepositoryProps;
};

export default function PublishRepositoryDialog({
  open,
  onOpenChange,
  selectedRepository,
}: PublishRepositoryDialogProps) {
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [remoteUrl, setRemoteUrl] = useState<string>("");

  const { showError, errorDialog } = useErrorToast();

  function resetStates() {
    setRemoteUrl("");
    setIsPublishing(false);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      resetStates();
    }
    onOpenChange(nextOpen);
  }

  async function handlePublishRepository() {
    setIsPublishing(true);
    try {
      await publishRepository(selectedRepository.path, remoteUrl.trim());
      queryClient.invalidateQueries({
        queryKey: hasOriginQueryKey(selectedRepository.path),
      });
    } catch (e) {
      showError("Could not publish repository", e);
    } finally {
      handleOpenChange(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-120 lg:max-w-140">
        <DialogHeader className="flex flex-row gap-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-subdued">
            <CloudUpload className="size-5 shrink-0 text-primary-emphasis" />
          </span>
          <div className="flex flex-col gap-1">
            <DialogTitle className="max-w-75 truncate">
              Publish {selectedRepository.name}
            </DialogTitle>
            <DialogDescription>
              Connect it to GitHub, GitLab or any other Git server.
            </DialogDescription>
          </div>
        </DialogHeader>
        <Separator />
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            handlePublishRepository();
          }}
        >
          <div className="flex flex-col gap-1">
            <Label htmlFor="remote-url">Remote URL</Label>
            <Input
              required
              autoFocus
              id="remote-url"
              placeholder="https://host/owner/repo.git"
              aria-describedby="remote-url-hint"
              value={remoteUrl}
              onChange={(e) => {
                setRemoteUrl(e.target.value);
              }}
            />
            <div className="flex items-start gap-1 contain-inline-size">
              <Info className="mt-0.5 size-3 shrink-0 text-muted-foreground" />
              <span
                id="remote-url-hint"
                className="text-xs text-muted-foreground"
              >
                Create an empty repository first, without a README, .gitignore
                or license.
              </span>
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
              aria-label="Publish repository"
              title="Publish repository"
              disabled={isPublishing || remoteUrl.trim() === ""}
              aria-busy={isPublishing}
              size={"sm"}
              className={
                isPublishing ? "disabled:opacity-100" : "text-foreground"
              }
            >
              {isPublishing ? (
                <BouncingDots className="w-8" />
              ) : (
                "Publish repository"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
      {errorDialog}
    </Dialog>
  );
}
