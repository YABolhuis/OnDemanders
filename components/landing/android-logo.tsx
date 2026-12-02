import type { SVGProps } from "react";

/**
 * Android robot. Google Inc., CC BY 3.0, via Wikimedia Commons
 * (File:Android_robot.svg).
 */
export function AndroidLogo({ className, ...rest }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-147 -70 294 345" className={className} aria-hidden {...rest}>
      <g fill="#a4c639">
        <use strokeWidth={14.4} href="#android-body" stroke="#fff" />
        <use href="#android-side" transform="scale(-1,1)" />
        <g id="android-side" stroke="#fff" strokeWidth={7.2}>
          <rect rx="6.5" transform="rotate(29)" height="86" width="13" y="-86" x="14" />
          <rect id="android-leg" rx="24" height="133" width="48" y="41" x="-143" />
          <use y="97" x="85" href="#android-leg" />
        </g>
        <g id="android-body">
          <ellipse cy="41" rx="91" ry="84" />
          <rect rx="22" height="182" width="182" y="20" x="-91" />
        </g>
      </g>
      <g stroke="#fff" strokeWidth={7.2} fill="#fff">
        <path d="m-95 44.5h190" />
        <circle cx="-42" r="4" />
        <circle cx="42" r="4" />
      </g>
    </svg>
  );
}
