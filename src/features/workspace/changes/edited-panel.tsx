import { Rocket } from "lucide-react";

export default function EditedPanel() {
  return (
    <div className="flex-2 p-2">
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex h-full w-full items-center justify-center gap-2">
          <span className="text-xs text-muted-foreground">Coming soon.</span>
          <Rocket className="size-5 text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}
