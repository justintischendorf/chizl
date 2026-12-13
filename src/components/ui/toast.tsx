import { cva, type VariantProps } from "class-variance-authority";
import {
  CircleCheck,
  CircleExclamationPoint,
  CircleX,
  Info,
  X,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type HTMLMotionProps,
} from "motion/react";
import { useEffect, useState, type ReactNode } from "react";

import { cn } from "../../lib/utils";
import Button from "./button";
import CopyButton from "./copy-button";

export const toastVariants = cva(
  "pointer-events-auto fixed top-[65px] left-[10%] z-999 flex max-h-[calc(100%-78px)] w-[80%] flex-col rounded-xl border border-foreground/50 p-2 text-sm text-foreground",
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

type ToastProps = Omit<HTMLMotionProps<"div">, "title" | "children"> &
  VariantProps<typeof toastVariants> & {
    title: string;
    children?: ReactNode;
  };

export default function Toast({
  className,
  variant,
  children,
  title,
  ...props
}: ToastProps) {
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const shouldReduceMotion = useReducedMotion();
  const offscreen = shouldReduceMotion ? 0 : -120;

  useEffect(() => {
    if (isVisible && variant !== "error") {
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 7000);

      return () => clearTimeout(timer);
    }
  });

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="toast"
          role={variant === "error" ? "alert" : "status"}
          data-slot="toast"
          className={cn(toastVariants({ variant }), className)}
          initial={{ opacity: 0, y: offscreen, scale: 0.96 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { type: "spring", stiffness: 380, damping: 28 },
          }}
          exit={{
            opacity: 0,
            y: offscreen,
            scale: 0.96,
            transition: { duration: 0.2, ease: "easeIn" },
          }}
          {...props}
        >
          <div className="flex shrink-0 items-center gap-2">
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-full",
                variant === "success"
                  ? "bg-positive-subdued"
                  : variant === "warning"
                    ? "bg-warning-subdued"
                    : variant === "error"
                      ? "bg-destructive-subdued"
                      : "bg-primary-subdued",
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
            <span className="min-w-0 flex-1 text-base font-bold">{title}</span>
            <div className="flex shrink-0 items-center gap-1">
              {variant === "error" && (
                <CopyButton
                  value={String(children)}
                  className="bg-background"
                />
              )}
              <Button
                type="button"
                aria-label="Close Toast"
                title="Close Toast"
                variant={"ghost"}
                size={"icon-sm"}
                onClick={(e) => {
                  e.preventDefault();
                  setIsVisible(false);
                }}
              >
                <X />
              </Button>
            </div>
          </div>
          <div className="min-h-0 overflow-y-auto pl-2 wrap-break-word text-muted-foreground">
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
