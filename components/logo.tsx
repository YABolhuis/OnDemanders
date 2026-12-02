import Link from "next/link";

type LogoProps = { href?: string };

/** The Optisend wordmark already used in the app header and on the login page. */
export function Logo({ href = "/" }: LogoProps) {
  return (
    <Link href={href} aria-label="Optisend" className="inline-flex shrink-0 items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/optisend-logo.png"
        alt=""
        width={954}
        height={210}
        className="h-8 w-auto sm:h-9"
      />
    </Link>
  );
}
