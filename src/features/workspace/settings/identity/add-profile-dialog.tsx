import { useMutation } from "@tanstack/react-query";
import { User } from "lucide-react";
import { useState } from "react";

import { BouncingDots } from "../../../../components/ui/bouncing-dots";
import Button from "../../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../../components/ui/dialog";
import Input from "../../../../components/ui/input";
import { Label } from "../../../../components/ui/label";
import { Separator } from "../../../../components/ui/separator";
import { profilesQueryKey } from "../../../../hooks/use-profiles";
import { addProfile } from "../../../../lib/profiles";
import { queryClient } from "../../../../lib/query-client";

type AddProfileDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onError: (title: string, error: unknown) => void;
};

export default function AddProfileDialog({
  open,
  onOpenChange,
  onError,
}: AddProfileDialogProps) {
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");

  function resetStates() {
    setName("");
    setEmail("");
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      resetStates();
    }
    onOpenChange(nextOpen);
  }

  const { mutate: add, isPending: isAdding } = useMutation({
    mutationFn: async () => {
      await addProfile({ name, email });
    },
    onSuccess: () => handleOpenChange(false),
    onError: (e) => {
      handleOpenChange(false);
      onError("Failed to add profile", e);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: profilesQueryKey }),
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-120 lg:max-w-140">
        <DialogHeader className="flex flex-row gap-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-subdued">
            <User className="size-5 shrink-0 text-primary-emphasis" />
          </span>
          <div className="flex flex-col gap-1">
            <DialogTitle>Create a new profile</DialogTitle>
            <DialogDescription>Set your name and email</DialogDescription>
          </div>
        </DialogHeader>
        <Separator />
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <Label htmlFor="new-profile-name">Name</Label>
              <Input
                required
                autoFocus
                id="new-profile-name"
                placeholder="Test User"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="new-profile-email">Email</Label>
              <Input
                required
                id="new-profile-email"
                type="email"
                placeholder="test@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
              aria-label="Create profile"
              title="Create profile"
              aria-busy={isAdding}
              disabled={
                isAdding ||
                name.trim().length === 0 ||
                email.trim().length === 0
              }
              size={"sm"}
            >
              {isAdding ? <BouncingDots className="w-8" /> : "Create profile"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
