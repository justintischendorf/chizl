import { useCallback, useState } from "react";

import ToastDialog from "../components/toast-dialog";
import { toast } from "../components/ui/toast";

export default function useErrorToast() {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [errorTitle, setErrorTitle] = useState<string>("");
  const [errorDetails, setErrorDetails] = useState<string>("");

  const showError = useCallback((title: string, error: unknown) => {
    const details = error instanceof Error ? error.message : String(error);
    const id = toast.add({
      type: "error",
      title,
      actionProps: {
        children: "Details",
        onClick() {
          setErrorTitle(title);
          setErrorDetails(details);
          setIsOpen(true);
          toast.close(id);
        },
      },
    });
  }, []);

  const errorDialog = (
    <ToastDialog
      open={isOpen}
      onOpenChange={setIsOpen}
      title={errorTitle}
      details={errorDetails}
    />
  );

  return { showError, errorDialog };
}
