import { GlassIcon, type IconProps } from "./glass-icon";

export function PanelLeft(props: IconProps) {
  return (
    <GlassIcon
      body={<path d="M3 7a3 3 0 0 1 3-3h3v16H6a3 3 0 0 1-3-3Z" />}
      {...props}
    >
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M9 4v16" />
    </GlassIcon>
  );
}
