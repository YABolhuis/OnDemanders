import type { SVGProps } from "react";

/**
 * Four equal panes in the same proportion as the Windows mark supplied for the
 * site: each pane is 91 units and the cross is 10, so the gap stays a thin
 * cross instead of splitting the mark into four floating squares.
 */
export function WindowsLogo({ className, ...rest }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 192 192"
      width="112"
      height="112"
      fill="#1977D2"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden
      {...rest}
    >
      <rect x="0" y="0" width="91" height="91" />
      <rect x="101" y="0" width="91" height="91" />
      <rect x="0" y="101" width="91" height="91" />
      <rect x="101" y="101" width="91" height="91" />
    </svg>
  );
}
