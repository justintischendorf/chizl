import { Cog } from "lucide-react";

import Button from "./ui/button";

export default function TitleBar() {
  return (
    <header
      data-tauri-drag-region
      className="relative flex h-13 shrink-0 items-center justify-end border-b border-border px-5"
    >
      <span className="pointer-events-none absolute inset-x-0 text-center text-xs text-muted-foreground">
        Chizl
      </span>
      <Button
        type="button"
        aria-label="Settings"
        title="Settings"
        size="icon-sm"
        variant="ghost"
        className="text-muted-foreground"
      >
        <Cog className="size-5" />
      </Button>
    </header>
  );
}
