import { GlassIcon, type IconProps } from "./glass-icon";

export function Plus(props: IconProps) {
  return (
    <GlassIcon dots={<circle cx="19" cy="5" r="1.6" />} {...props}>
      <path d="M11 6v13" />
      <path d="M4.5 12.5h13" />
    </GlassIcon>
  );
}
