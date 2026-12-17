import { GlassIcon, type IconProps } from "./glass-icon";

export function RefreshCw(props: IconProps) {
  return (
    <GlassIcon dots={<circle cx="12" cy="12" r="1.6" />} {...props}>
      <path d="M5.07 16A8 8 0 0 1 17.66 6.34" />
      <path d="M13.4 6.34h4.26V2.08" />
      <path d="M18.93 16A8 8 0 0 1 6.34 17.66" />
      <path d="M10.6 17.66H6.34v4.26" />
    </GlassIcon>
  );
}
