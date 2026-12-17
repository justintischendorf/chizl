import { useId, type ReactNode, type SVGProps } from "react";

import { cn } from "../../lib/utils";

export type IconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
};

type GlassIconProps = IconProps & {
  body?: ReactNode;
  dots?: ReactNode;
  children: ReactNode;
};

export function GlassIcon({
  body,
  dots,
  children,
  size = 24,
  className,
  ...props
}: GlassIconProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const tintId = `glass-tint-${id}`;
  const glossId = `glass-gloss-${id}`;
  const lineId = `glass-line-${id}`;
  const shineId = `glass-shine-${id}`;
  const glowId = `glass-glow-${id}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      overflow="visible"
      aria-hidden={props["aria-label"] ? undefined : true}
      className={cn("shrink-0", className)}
      {...props}
    >
      <defs>
        <linearGradient id={tintId} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.55" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id={glossId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="0.46" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id={lineId}
          gradientUnits="userSpaceOnUse"
          x1="4"
          y1="2"
          x2="20"
          y2="22"
        >
          <stop offset="0" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.7" />
        </linearGradient>
        <linearGradient
          id={shineId}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="2"
          x2="0"
          y2="17"
        >
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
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
      <g filter={`url(#${glowId})`}>
        {body && (
          <>
            <g fill={`url(#${tintId})`} stroke="none">
              {body}
            </g>
            <g fill={`url(#${glossId})`} stroke="none">
              {body}
            </g>
          </>
        )}
        <g stroke={`url(#${lineId})`}>{children}</g>
        {dots && (
          <g fill="currentColor" stroke="none">
            {dots}
          </g>
        )}
        <g
          stroke={`url(#${shineId})`}
          strokeWidth={0.7}
          transform="translate(-0.35 -0.45)"
        >
          {children}
        </g>
      </g>
    </svg>
  );
}
