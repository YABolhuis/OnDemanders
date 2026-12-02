import type { ImgHTMLAttributes, SVGProps } from "react";

/**
 * Dark-grey Apple mark for iOS. Public domain, Rob Janoff, via Wikimedia Commons
 * (File:Apple_logo_dark_grey.svg).
 */
const iosApplePath =
  "M824.66636 779.30363c-15.12299 34.93724-33.02368 67.09674-53.7638 96.66374-28.27076 40.3074-51.4182 68.2078-69.25717 83.7012-27.65347 25.4313-57.2822 38.4556-89.00964 39.1963-22.77708 0-50.24539-6.4813-82.21973-19.629-32.07926-13.0861-61.55985-19.5673-88.51583-19.5673-28.27075 0-58.59083 6.4812-91.02193 19.5673-32.48053 13.1477-58.64639 19.9994-78.65196 20.6784-30.42501 1.29623-60.75123-12.0985-91.02193-40.2457-19.32039-16.8514-43.48632-45.7394-72.43607-86.6641-31.060778-43.7024-56.597041-94.37983-76.602609-152.15586C10.740416 658.44309 0 598.01283 0 539.50845c0-67.01648 14.481044-124.8172 43.486336-173.25401C66.28194 327.34823 96.60818 296.6578 134.5638 274.1276c37.95566-22.53016 78.96676-34.01129 123.1321-34.74585 24.16591 0 55.85633 7.47508 95.23784 22.166 39.27042 14.74029 64.48571 22.21538 75.54091 22.21538 8.26518 0 36.27668-8.7405 83.7629-26.16587 44.90607-16.16001 82.80614-22.85118 113.85458-20.21546 84.13326 6.78992 147.34122 39.95559 189.37699 99.70686-75.24463 45.59122-112.46573 109.4473-111.72502 191.36456.67899 63.8067 23.82643 116.90384 69.31888 159.06309 20.61664 19.56727 43.64066 34.69027 69.2571 45.4307-5.55531 16.11062-11.41933 31.54225-17.65372 46.35662zM631.70926 20.0057c0 50.01141-18.27108 96.70693-54.6897 139.92782-43.94932 51.38118-97.10817 81.07162-154.75459 76.38659-.73454-5.99983-1.16045-12.31444-1.16045-18.95003 0-48.01091 20.9006-99.39207 58.01678-141.40314 18.53027-21.27094 42.09746-38.95744 70.67685-53.0663C578.3158 9.00229 605.2903 1.31621 630.65988 0c.74076 6.68575 1.04938 13.37191 1.04938 20.00505z";

type LogoProps = SVGProps<SVGSVGElement>;

/**
 * Two-tone Mac OS face. Public domain, via Wikimedia Commons
 * (File:Mac_OS-based_free_icon.svg).
 */
export function MacOsLogo({ className, ...rest }: LogoProps) {
  return (
    <svg viewBox="0 0 137.2 106.7" className={className} aria-hidden {...rest}>
      <g transform="translate(0,-945.66217)">
        <rect width="68.6" height="106.7" x="0" y="945.66217" fill="#204a87" />
        <rect width="68.6" height="106.7" x="68.6" y="945.66217" fill="#729fcf" />
        <path d="M 37.5,963.36218 L 37.5,979.46218" fill="none" stroke="#3465a4" strokeWidth="6" />
        <path d="M 95.75,963.36218 L 95.75,979.46218" fill="none" stroke="#2e3436" strokeWidth="6" />
        <path
          d="M 24.798178,1019.1221 C 24.798178,1019.1221 42.209665,1030.7297 68.590705,1029.6745 C 94.971746,1028.6192 112.91085,1020.1773 112.91085,1020.1773"
          fill="none"
          stroke="#3465a4"
          strokeWidth="6"
        />
        <path
          d="M 24.798178,1019.1221 C 24.798178,1019.1221 42.209665,1030.7297 68.590705,1029.6745"
          fill="none"
          stroke="#2e3436"
          strokeWidth="6"
        />
      </g>
    </svg>
  );
}

export function IosLogo({ className, ...rest }: LogoProps) {
  return (
    <svg
      viewBox="0 0 842.32007 1000.0001"
      fill="#e8e8e8"
      className={className}
      aria-hidden
      {...rest}
    >
      <path d={iosApplePath} />
    </svg>
  );
}

/**
 * Tux, the Linux mascot. Larry Ewing, Simon Budig and Garrett LeSage, via
 * Wikimedia Commons (File:Tux.svg). Attribution required.
 */
export function LinuxLogo({ className, ...rest }: ImgHTMLAttributes<HTMLImageElement>) {
  return (
    // The file is already a vector, so the image optimizer does not help it.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logos/tux.svg"
      alt=""
      className={`object-contain ${className ?? ""}`}
      {...rest}
    />
  );
}

/**
 * The Google mark from the public-domain Chromebook logo (Wikimedia Commons,
 * File:Chromebook-logo.svg). The word Chromebook is set underneath in the row.
 */
export function ChromebookLogo({ className, ...rest }: LogoProps) {
  return (
    <svg viewBox="0 0 90 90" className={className} aria-hidden {...rest}>
      <defs>
        <linearGradient
          id="chromebook-red"
          x1="3.2173"
          y1="15"
          x2="44.7812"
          y2="15"
          gradientUnits="userSpaceOnUse"
          gradientTransform="matrix(1, 0, 0, 1, 25.241314, 190.959395)"
        >
          <stop offset="0" stopColor="#d93025" />
          <stop offset="1" stopColor="#ea4335" />
        </linearGradient>
        <linearGradient
          id="chromebook-yellow"
          x1="20.7219"
          y1="47.6791"
          x2="41.5039"
          y2="11.6837"
          gradientUnits="userSpaceOnUse"
          gradientTransform="matrix(1, 0, 0, 1, 25.241314, 190.959395)"
        >
          <stop offset="0" stopColor="#fcc934" />
          <stop offset="1" stopColor="#fbbc04" />
        </linearGradient>
        <linearGradient
          id="chromebook-green"
          x1="26.5981"
          y1="46.5015"
          x2="5.8161"
          y2="10.506"
          gradientUnits="userSpaceOnUse"
          gradientTransform="matrix(1, 0, 0, 1, 25.241314, 190.959395)"
        >
          <stop offset="0" stopColor="#1e8e3e" />
          <stop offset="1" stopColor="#34a853" />
        </linearGradient>
      </defs>
      <circle
        cx="49.242"
        cy="214.954"
        r="12"
        fill="#fff"
        transform="matrix(1.8772200345993042, 0, 0, 1.8717880249023438, -47.30881760358431, -357.42641295052454)"
      />
      <g transform="matrix(1.8772200345993042, 0, 0, 1.8717880249023438, -47.30881760358431, -357.42641295052454)">
        <path
          fill="url(#chromebook-red)"
          d="M 49.242 202.96 L 70.023 202.96 C 60.79 186.962 37.702 186.959 28.464 202.953 C 28.463 202.956 28.461 202.96 28.459 202.963 L 38.85 220.96 L 38.859 220.957 C 34.231 212.976 39.978 202.977 49.204 202.96 C 49.217 202.96 49.229 202.96 49.242 202.96 Z"
        />
        <path
          fill="url(#chromebook-yellow)"
          d="M 59.633 220.963 L 49.242 238.96 C 67.713 238.962 79.26 218.969 70.027 202.971 C 70.025 202.969 70.023 202.966 70.022 202.963 L 49.241 202.963 L 49.238 202.972 C 58.464 202.954 64.25 212.931 59.652 220.929 C 59.646 220.941 59.639 220.952 59.633 220.963 Z"
        />
        <path
          fill="url(#chromebook-green)"
          d="M 38.85 220.963 L 28.46 202.966 C 19.222 218.96 30.763 238.957 49.234 238.96 C 49.237 238.96 49.241 238.96 49.244 238.96 L 59.635 220.963 L 59.628 220.956 C 55.03 228.955 43.498 228.977 38.869 220.995 C 38.863 220.985 38.857 220.974 38.85 220.963 Z"
        />
      </g>
      <circle
        cx="49.242"
        cy="214.96"
        r="9.5"
        fill="#1a73e8"
        transform="matrix(1.8772200345993042, 0, 0, 1.8717880249023438, -47.30881760358431, -357.42641295052454)"
      />
    </svg>
  );
}
