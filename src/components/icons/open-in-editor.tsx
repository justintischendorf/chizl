import { useId } from "react";

import { cn } from "../../lib/utils";
import type { IconProps } from "./glass-icon";

const OUTLINE =
  "M70.91 99.32a6.2 6.2 0 0 0 4.96-.19l20.59-9.91A6.25 6.25 0 0 0 100 83.59V16.41a6.25 6.25 0 0 0-3.54-5.63L75.87.87a6.23 6.23 0 0 0-7.1 1.21L29.36 38.04 12.19 25.01a4.16 4.16 0 0 0-5.32.24l-5.5 5a4.17 4.17 0 0 0 0 6.17L16.25 50 1.36 63.58a4.17 4.17 0 0 0 0 6.17l5.5 5a4.16 4.16 0 0 0 5.32.24l17.17-13.03 39.41 35.96a6.2 6.2 0 0 0 2.15 1.4ZM75.02 27.3 45.11 50l29.91 22.7V27.3Z";
const ARM_DOWN =
  "M96.46 10.8 75.86.88A6.23 6.23 0 0 0 68.75 2.08L1.3 63.58a4.17 4.17 0 0 0 0 6.17l5.51 5a4.16 4.16 0 0 0 5.32.24L93.36 13.37C96.09 11.3 100 13.25 100 16.67v-.24a6.25 6.25 0 0 0-3.54-5.63Z";
const ARM_UP =
  "M96.46 89.2 75.86 99.12a6.23 6.23 0 0 1-7.11-1.2L1.3 36.42a4.17 4.17 0 0 1 0-6.17l5.51-5a4.16 4.16 0 0 1 5.32-.24l81.23 61.62c2.73 2.07 6.64.12 6.64-3.3v.24a6.25 6.25 0 0 1-3.54 5.63Z";
const BAR =
  "M75.86 99.13a6.23 6.23 0 0 1-7.11-1.21c2.31 2.31 6.25.67 6.25-2.59V4.67c0-3.26-3.94-4.9-6.25-2.59a6.23 6.23 0 0 1 7.11-1.21l20.6 9.91A6.25 6.25 0 0 1 100 16.41v67.18a6.25 6.25 0 0 1-3.54 5.63l-20.6 9.91Z";

export function OpenInEditor({ size = 24, className, ...props }: IconProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const armId = `editor-arm-${id}`;
  const barId = `editor-bar-${id}`;
  const glossId = `editor-gloss-${id}`;
  const glowId = `editor-glow-${id}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      overflow="visible"
      aria-hidden={props["aria-label"] ? undefined : true}
      className={cn("shrink-0", className)}
      {...props}
    >
      <defs>
        <linearGradient id={armId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.55" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={barId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="1" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id={glossId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="0.46" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow
            dx="0"
            dy="0.8"
            stdDeviation="1.1"
            floodColor="currentColor"
            floodOpacity="0.5"
          />
        </filter>
      </defs>
      <g filter={`url(#${glowId})`} transform="translate(2 2) scale(0.2)">
        <path d={ARM_UP} fill={`url(#${armId})`} />
        <path d={ARM_DOWN} fill={`url(#${armId})`} />
        <path d={BAR} fill={`url(#${barId})`} />
        <path d={OUTLINE} fill={`url(#${glossId})`} fillRule="evenodd" />
        <path
          d={OUTLINE}
          fillRule="evenodd"
          stroke="currentColor"
          strokeOpacity="0.9"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
