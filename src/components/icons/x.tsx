import { GlassIcon, type IconProps } from "./glass-icon";

export function X(props: IconProps) {
  return (
    <GlassIcon {...props}>
      <path d="M17.5 6.5l-11 11" />
      <path d="m6.5 6.5 11 11" />
    </GlassIcon>
  );
}
