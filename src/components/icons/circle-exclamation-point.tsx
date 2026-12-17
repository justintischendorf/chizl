import { GlassIcon, type IconProps } from "./glass-icon";

export function CircleExclamationPoint(props: IconProps) {
  return (
    <GlassIcon
      body={<circle cx="12" cy="12" r="9" />}
      dots={
        <>
          <circle cx="18.36" cy="5.64" r="1.4" />
          <circle cx="12" cy="16.25" r="1.15" />
        </>
      }
      {...props}
    >
      <path d="M20.16 8.2A9 9 0 1 1 15.8 3.84" />
      <path d="M12 7.5v5" />
    </GlassIcon>
  );
}
