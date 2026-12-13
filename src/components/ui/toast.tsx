import { cva, type VariantProps } from "class-variance-authority";
import {
  CircleCheck,
  CircleExclamationPoint,
  CircleX,
  Info,
  X,
} from "lucide-react";
import { useEffect, useState, type ComponentProps } from "react";

import { cn } from "../../lib/utils";
import Button from "./button";
import CopyButton from "./copy-button";

export const toastVariants = cva(
  "fixed top-[65px] left-[10%] z-999 flex max-h-[calc(100%-78px)] w-[80%] items-start gap-5 rounded-xl border border-foreground/50 p-5 text-sm text-foreground",
  {
    variants: {
      variant: {
        default: "bg-muted",
        success: "border-positive/50 bg-positive-subdued text-positive",
        warning: "border-warning/50 bg-warning-subdued text-warning",
        error:
          "border-destructive/50 bg-destructive-subdued font-mono text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const iconSize = "size-5 shrink-0";

type ToastProps = Omit<ComponentProps<"div">, "title"> &
  VariantProps<typeof toastVariants> & {
    title: string;
  };

export default function Toast({
  className,
  variant,
  children,
  title,
  ...props
}: ToastProps) {
  const [isVisible, setIsVisible] = useState<boolean>(true);

  useEffect(() => {
    if (isVisible && variant !== "error") {
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 5000);

      return () => clearTimeout(timer);
    }
  });

  return (
    <>
      {isVisible && (
        <div
          role="status"
          data-slot="toast"
          className={cn(toastVariants({ variant }), className)}
          {...props}
        >
          {isVisible && variant !== "error" && (
            <div className="absolute top-2 left-[10%] h-px w-[80%] overflow-hidden rounded-full bg-foreground/10">
              <div className="h-full origin-left animate-[shrink_5s_linear_forwards] bg-muted-foreground" />
            </div>
          )}
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-full",
              variant === "success"
                ? "bg-positive/20"
                : variant === "warning"
                  ? "bg-warning/20"
                  : variant === "error"
                    ? "bg-destructive/20"
                    : "bg-foreground/10",
            )}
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
          </span>
          <div className="flex min-h-0 min-w-0 flex-1 flex-col self-stretch">
            <span className="flex min-h-9 shrink-0 items-center text-base font-bold">
              {variant !== "error" ? (
                title
              ) : (
                <span className="flex items-center gap-3">
                  <span>{title}</span>
                  <CopyButton
                    value={String(children)}
                    className="bg-background"
                  />
                </span>
              )}
            </span>
            <span className="min-h-0 overflow-y-auto text-muted-foreground">
              {children}
            </span>
          </div>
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
