import { GlassIcon, type IconProps } from "./glass-icon";

export function FolderSearch(props: IconProps) {
  return (
    <GlassIcon
      body={
        <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h7.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z" />
      }
      {...props}
    >
      <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h7.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z" />
      <circle cx="11.25" cy="13.25" r="2.5" />
      <path d="m13.1 15.1 1.9 1.9" />
    </GlassIcon>
  );
}
