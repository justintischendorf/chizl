import { GlassIcon, type IconProps } from "./glass-icon";

export function CircleX(props: IconProps) {
  return (
    <GlassIcon
      body={<circle cx="12" cy="12" r="9" />}
      dots={<circle cx="18.36" cy="5.64" r="1.4" />}
      {...props}
    >
      <path d="M20.16 8.2A9 9 0 1 1 15.8 3.84" />
      <path d="m9.5 9.5 5 5" />
      <path d="m14.5 9.5-5 5" />
    </GlassIcon>
  );
}
