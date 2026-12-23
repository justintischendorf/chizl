import { Check, CircleX, Copy } from "lucide-react";
import { useEffect, useState } from "react";

import Button from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Separator } from "./ui/separator";

type ToastDialoProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  details: string;
  title: string;
};

export default function ToastDialog({
  open,
  onOpenChange,
  title,
  details,
}: ToastDialoProps) {
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const handleOpenChange = (nextOpen: boolean) => onOpenChange(nextOpen);

  function handleCopyToClipboard() {
    navigator.clipboard.writeText(`${title}: ${details}`);
    setIsCopied(true);
  }

  useEffect(() => {
    if (isCopied) {
      const timer = setTimeout(() => {
        setIsCopied(false);
      }, 2000);

      return () => clearTimeout(timer);
    }
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-120 lg:max-w-140">
        <DialogHeader className="flex flex-row gap-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg">
            <CircleX className="size-5 shrink-0 text-destructive" />
          </span>
          <div className="flex flex-col gap-1">
            <DialogTitle className="text-destructive">{title}</DialogTitle>
            <DialogDescription>
              <Button
                type="button"
                aria-label="Copy to clipboard"
                title="Copy to clipboard"
                size={"xs"}
                variant={"ghost"}
                className="p-0"
                onClick={(e) => {
                  e.preventDefault();
                  handleCopyToClipboard();
                }}
              >
                {!isCopied ? <Copy /> : <Check className="text-positive" />}
                <span>Copy to clipboard</span>
              </Button>
            </DialogDescription>
          </div>
        </DialogHeader>
        <Separator />
        <div className="max-h-[50vh] overflow-y-auto">{details}</div>
      </DialogContent>
    </Dialog>
  );
}
