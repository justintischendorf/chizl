import { GlassIcon, type IconProps } from "./glass-icon";

export function CircleCheck(props: IconProps) {
  return (
    <GlassIcon
      body={<circle cx="12" cy="12" r="9" />}
      dots={<circle cx="18.36" cy="5.64" r="1.4" />}
      {...props}
    >
      <path d="M20.16 8.2A9 9 0 1 1 15.8 3.84" />
      <path d="m8.5 12.2 2.5 2.5 4.5-5" />
    </GlassIcon>
  );
}
