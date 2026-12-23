import { useMutation } from "@tanstack/react-query";
import { Plus, Trash } from "lucide-react";
import { Fragment, useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../../../components/ui/alert-dialog";
import { BouncingDots } from "../../../../components/ui/bouncing-dots";
import Button from "../../../../components/ui/button";
import { Separator } from "../../../../components/ui/separator";
import { profilesQueryKey } from "../../../../hooks/use-profiles";
import { deleteProfile, type ProfileProps } from "../../../../lib/profiles";
import { queryClient } from "../../../../lib/query-client";
import AddProfileDialog from "./add-profile-dialog";

type GitIdentityProps = {
  profiles: ProfileProps[] | undefined;
  currentProfile: ProfileProps | undefined;
  onError: (title: string, error: unknown) => void;
};

export default function GitIdentityContent({
  profiles,
  currentProfile,
  onError,
}: GitIdentityProps) {
  const [alertDialogOpen, setAlertDialogOpen] = useState<boolean>(false);
  const [addProfileDialogOpen, setAddProfileDialogOpen] =
    useState<boolean>(false);
  const [selectedProfile, setSelectedProfile] = useState<ProfileProps>();

  const { mutate: removeProfile, isPending: isDeleting } = useMutation({
    mutationFn: async (profile: ProfileProps) => {
      await deleteProfile(profile);
    },
    onError: (e) => onError("Failed to delete profile", e),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: profilesQueryKey }),
  });

  return (
    <div className="flex h-full w-full flex-col gap-5">
      <div>
        <h1 className="text-base text-foreground">Author identities</h1>
        <p className="text-xs text-muted-foreground">
          Manage the author names and email addresses available for your
          commits.
        </p>
      </div>
      <div className="flex flex-col overflow-hidden rounded-xl border border-border">
        {profiles?.map((profile) => (
          <Fragment key={`${profile.name}<${profile.email}>`}>
            <div className="group/profile flex items-center justify-between p-2 hover:bg-muted-subdued">
              <div className="flex items-center gap-2">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-subdued text-xxs text-primary-emphasis">
                  {profile.name.slice(0, 2).toUpperCase()}
                </span>
                <div className="flex flex-col">
                  <span className="text-sm text-foreground">
                    {profile.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {profile.email}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 opacity-0 transition-opacity group-hover/profile:opacity-100">
                {profile.name === currentProfile?.name &&
                profile.email === currentProfile?.email ? (
                  <span className="rounded-xl bg-positive-subdued px-2 py-1 text-xs text-positive">
                    In use
                  </span>
                ) : (
                  <Button
                    type="button"
                    aria-label="Delete profile"
                    title="Delete Profile"
                    variant="destructive"
                    size="icon-xs"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedProfile(profile);
                      setAlertDialogOpen(true);
                    }}
                  >
                    {isDeleting ? <BouncingDots className="w-6" /> : <Trash />}
                  </Button>
                )}
              </div>
            </div>
            <Separator />
          </Fragment>
        ))}
        <Button
          type="button"
          aria-label="Create new profile"
          title="Create new Profile"
          variant="ghost"
          className="h-13 justify-start rounded-none px-2 hover:bg-muted-subdued"
          disabled={isDeleting}
          onClick={(e) => {
            e.preventDefault();
            setAddProfileDialogOpen(true);
          }}
        >
          <div className="flex items-center gap-2">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-dashed border-muted-foreground/20 bg-muted text-xxs text-muted-foreground">
              <Plus className="size-3 shrink-0" />
            </span>
            <span className="text-xs text-muted-foreground">Add profile</span>
          </div>
        </Button>
      </div>
      <AlertDialog open={alertDialogOpen} onOpenChange={setAlertDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader className="min-w-0">
            <AlertDialogTitle className="flex w-full min-w-0 gap-1">
              <span className="shrink-0">Delete</span>
              <span className="min-w-0 truncate">{selectedProfile?.name} </span>
              <span className="shrink-0">from Chizl?</span>
            </AlertDialogTitle>
            <AlertDialogDescription>
              This profile will be deleted from Chizl. Commits you have already
              made keep their author name and email address.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant={"destructive"}
              onClick={(e) => {
                e.preventDefault();
                setAlertDialogOpen(false);
                if (selectedProfile) removeProfile(selectedProfile);
              }}
            >
              Delete profile
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AddProfileDialog
        open={addProfileDialogOpen}
        onOpenChange={setAddProfileDialogOpen}
        onError={onError}
      />
    </div>
  );
}
