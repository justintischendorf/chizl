import { GlassIcon, type IconProps } from "./glass-icon";

export function ArrowDown(props: IconProps) {
  return (
    <GlassIcon
      dots={
        <>
          <circle cx="12" cy="6" r="1.4" />
          <circle cx="12" cy="2.4" r="0.9" opacity="0.5" />
        </>
      }
      {...props}
    >
      <path d="m7 15 5 5 5-5" />
      <path d="M12 20V10" />
    </GlassIcon>
  );
}
