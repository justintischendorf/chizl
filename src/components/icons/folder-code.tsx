import { GlassIcon, type IconProps } from "./glass-icon";

export function FolderCode(props: IconProps) {
  return (
    <GlassIcon
      body={
        <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h7.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z" />
      }
      {...props}
    >
      <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h7.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z" />
      <path d="m10 11.5-2 2.25 2 2.25" />
      <path d="m14 11.5 2 2.25-2 2.25" />
    </GlassIcon>
  );
}
