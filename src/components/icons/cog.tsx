import { GlassIcon, type IconProps } from "./glass-icon";

export function Cog(props: IconProps) {
  return (
    <GlassIcon
      body={<circle cx="12" cy="12" r="5.5" />}
      dots={<circle cx="12" cy="12" r="1.6" />}
      {...props}
    >
      <circle cx="12" cy="12" r="5.5" />
      <path d="M19.5 12h2" />
      <path d="M17.3 6.7l1.42-1.42" />
      <path d="M12 4.5v-2" />
      <path d="M6.7 6.7 5.28 5.28" />
      <path d="M4.5 12h-2" />
      <path d="M6.7 17.3l-1.42 1.42" />
      <path d="M12 19.5v2" />
      <path d="M17.3 17.3l1.42 1.42" />
    </GlassIcon>
  );
}
