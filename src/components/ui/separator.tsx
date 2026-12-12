import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";

export default function Separator({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      role="separator"
      className={cn("h-px w-full shrink-0 bg-muted-foreground/10", className)}
      {...props}
    />
  );
}
