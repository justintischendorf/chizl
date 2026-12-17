import { GlassIcon, type IconProps } from "./glass-icon";

export function GitBranch(props: IconProps) {
  return (
    <GlassIcon
      body={<circle cx="6" cy="18" r="2.5" />}
      dots={<circle cx="18" cy="6" r="2.5" />}
      {...props}
    >
      <path d="M6 3.5v12" />
      <path d="M18 8.5c0 4.5-3 7-12 7" />
      <circle cx="6" cy="18" r="2.5" />
    </GlassIcon>
  );
}
