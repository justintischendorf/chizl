import { homeDir, join } from "@tauri-apps/api/path";

export function trimTrailingSeparators(path: string): string {
  return path.trim().replace(/[\\/]+$/, "");
}

export async function expandHomeDir(path: string): Promise<string> {
  if (path === "~") return homeDir();
  if (path.startsWith("~/") || path.startsWith("~\\")) {
    return join(await homeDir(), path.slice(2));
  }
  return path;
}
