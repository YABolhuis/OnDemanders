import Link from "next/link";

type LogoProps = { href?: string; onLight?: boolean };

const lightSrc = "/logo/reclaim.webp";
const darkSrc = "/logo/reclaim-on-dark.webp";

/** Wordmark from the brand file: near-black on light pages, white on dark ones. */
export function Logo({ href = "/", onLight = false }: LogoProps) {
  return (
    <Link href={href} aria-label="ReclaimYourBrain home" className="inline-flex shrink-0 items-center">
      {/* Static brand file, same as the other landing images. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={onLight ? lightSrc : darkSrc}
        alt=""
        width={811}
        height={120}
        className="h-[18px] w-auto sm:h-[21px]"
      />
    </Link>
  );
}
