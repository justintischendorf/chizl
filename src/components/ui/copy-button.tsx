import { Check, Copy } from "lucide-react";
import { useEffect, useState, type ComponentProps } from "react";

import Button from "./button";

type CopyButtonProps = Omit<ComponentProps<"button">, "value"> & {
  value: string;
};

export default function CopyButton({
  className,
  value,
  ...props
}: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState<boolean>(false);

  useEffect(() => {
    if (isCopied) {
      const timer = setTimeout(() => {
        setIsCopied(false);
      }, 2000);

      return () => clearTimeout(timer);
    }
  });

  function handleCopyToClipboard() {
    navigator.clipboard.writeText(value);
    setIsCopied(true);
  }

  return (
    <Button
      type="button"
      aria-label="Copy to clipboard"
      title="Copy to clipboard"
      role="copy-button"
      className={className}
      {...props}
      variant={"outline"}
      size={"icon-sm"}
      onClick={handleCopyToClipboard}
    >
      {!isCopied ? (
        <Copy className="text-foreground" />
      ) : (
        <Check className="text-positive" />
      )}
    </Button>
  );
}
