import { GlassIcon, type IconProps } from "./glass-icon";

export function ArrowUp(props: IconProps) {
  return (
    <GlassIcon
      dots={
        <>
          <circle cx="12" cy="18" r="1.4" />
          <circle cx="12" cy="21.6" r="0.9" opacity="0.5" />
        </>
      }
      {...props}
    >
      <path d="m7 9 5-5 5 5" />
      <path d="M12 4v10" />
    </GlassIcon>
  );
}
