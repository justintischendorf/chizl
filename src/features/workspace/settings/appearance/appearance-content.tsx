import { Rocket } from "lucide-react";

export default function AppearanceContent() {
  return (
    <div className="flex h-full w-full items-center justify-center gap-1 text-xs text-muted-foreground">
      <span>Coming soon</span>
      <Rocket className="size-5" />
    </div>
  );
}
