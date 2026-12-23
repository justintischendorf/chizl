import { useMutation } from "@tanstack/react-query";
import { relaunch } from "@tauri-apps/plugin-process";
import { ArrowDownToLine } from "lucide-react";

import Button from "../../components/ui/button";
import { Swirling } from "../../components/ui/swirling";
import useErrorToast from "../../hooks/use-error-toast";
import useUpdate from "../../hooks/use-update";

export default function Updater() {
  const { showError, errorDialog } = useErrorToast();

  const { data: update } = useUpdate();

  const { mutate: install, isPending: isInstalling } = useMutation({
    mutationFn: async () => {
      await update!.downloadAndInstall();
      await relaunch();
    },
    onError: (e) => showError("Could not install update", e),
  });

  if (!update) return errorDialog;

  return (
    <>
      <Button
        type="button"
        aria-label={`Install update ${update.version}`}
        title={`Install update ${update.version}`}
        variant="ghost"
        size="icon-xs"
        className="text-primary-emphasis"
        disabled={isInstalling}
        onClick={() => install()}
      >
        {isInstalling ? (
          <Swirling className="size-6 shrink-0 text-foreground" />
        ) : (
          <ArrowDownToLine className="size-4 shrink-0" />
        )}
      </Button>
      {errorDialog}
    </>
  );
}
