import { GlassIcon, type IconProps } from "./glass-icon";

export function CloudDownload(props: IconProps) {
  return (
    <GlassIcon
      body={
        <path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5a4.25 4.25 0 0 1 0 8.5Z" />
      }
      {...props}
    >
      <path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5a4.25 4.25 0 0 1 0 8.5" />
      <path d="M12 12v8.5" />
      <path d="m9.25 17.75 2.75 2.75 2.75-2.75" />
    </GlassIcon>
  );
}
