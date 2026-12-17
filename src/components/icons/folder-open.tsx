import { GlassIcon, type IconProps } from "./glass-icon";

export function FolderOpen(props: IconProps) {
  return (
    <GlassIcon
      body={
        <path d="M5.2 11.9A1.5 1.5 0 0 1 6.6 11h13.9a1.2 1.2 0 0 1 1.1 1.7l-2.2 5.9A2.5 2.5 0 0 1 17.1 20H5.5A2.5 2.5 0 0 1 3 17.5Z" />
      }
      {...props}
    >
      <path d="M3 17V7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h6A2.5 2.5 0 0 1 19.5 10v1" />
      <path d="M3 17.5 5.2 11.9A1.5 1.5 0 0 1 6.6 11h13.9a1.2 1.2 0 0 1 1.1 1.7l-2.2 5.9A2.5 2.5 0 0 1 17.1 20H5.5A2.5 2.5 0 0 1 3 17.5" />
    </GlassIcon>
  );
}
