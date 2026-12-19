export type FileStatus = "A" | "M" | "D" | "U";

const CONFLICTS = ["UU", "AA", "DD", "AU", "UA", "DU", "UD"];

export function getFileStatus(status: string): FileStatus {
  if (CONFLICTS.includes(status)) return "U";
  if (status === "??") return "A";
  if (status.endsWith("D")) return "D";
  if (status.startsWith("A")) return "A";
  return "M";
}
