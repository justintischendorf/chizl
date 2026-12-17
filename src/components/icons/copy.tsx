import { GlassIcon, type IconProps } from "./glass-icon";

export function Copy(props: IconProps) {
  return (
    <GlassIcon
      body={<rect x="3" y="3" width="13" height="13" rx="3" />}
      {...props}
    >
      <rect x="8" y="8" width="13" height="13" rx="3" />
    </GlassIcon>
  );
}
