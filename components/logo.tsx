import Link from "next/link";

type LogoProps = { href?: string };

/** OnDemanders wordmark: white letters and the original green square, for the dark landing header. */
export function Logo({ href = "/" }: LogoProps) {
  return (
    <Link href={href} aria-label="OnDemanders" className="inline-flex shrink-0 items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo/ondemanders.png"
        alt=""
        width={1073}
        height={127}
        className="h-3.5 w-auto sm:h-4"
      />
    </Link>
  );
}
