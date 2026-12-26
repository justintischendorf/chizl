import { Rocket } from "lucide-react";

export default function DiffPanel() {
  return (
    <div className="flex-3 p-2">
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex h-full w-full items-center justify-center gap-2">
          <span className="text-xs text-muted-foreground">
            Diff coming soon.
          </span>
          <Rocket className="size-5 text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}
