import { cva, type VariantProps } from "class-variance-authority";
import {
  CircleCheck,
  CircleExclamationPoint,
  CircleX,
  Info,
  X,
} from "lucide-react";
import { useState, type ComponentProps } from "react";

import { cn } from "../../lib/utils";
import Button from "./button";

export const toastVariants = cva(
  "absolute top-[10%] left-[10%] z-999 flex min-h-10 w-[80%] items-center gap-5 rounded-xl border border-foreground/50 p-5 text-sm text-foreground",
  {
    variants: {
      variant: {
        default: "bg-muted",
        success: "border-positive/50 bg-positive/10 text-positive",
        warning: "border-warning/50 bg-warning/10 text-warning",
        error: "border-destructive/50 bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const iconSize = "size-5 shrink-0";

type ToastProps = ComponentProps<"div"> & VariantProps<typeof toastVariants>;

export default function Toast({
  className,
  variant,
  children,
  ...props
}: ToastProps) {
  const [isVisible, setIsVisible] = useState<boolean>(true);

  return (
    <>
      {isVisible && (
        <div
          role="status"
          data-slot="toast"
          className={cn(toastVariants({ variant }), className)}
          {...props}
        >
          {variant === "success" ? (
            <CircleCheck className={iconSize} />
          ) : variant === "warning" ? (
            <CircleExclamationPoint className={iconSize} />
          ) : variant === "error" ? (
            <CircleX className={iconSize} />
          ) : (
            <Info className={iconSize} />
          )}
          {children}
          <Button
            type="button"
            aria-label="Close Toast"
            title="Close Toast"
            variant={"ghost"}
            className="absolute top-2 right-2"
            onClick={(e) => {
              e.preventDefault();
              setIsVisible(false);
            }}
          >
            <X />
          </Button>
        </div>
      )}
    </>
  );
}
