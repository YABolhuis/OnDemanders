import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { EyebrowBadge } from "@/components/landing/eyebrow-badge";
import { TrustpilotStar } from "@/components/landing/trustpilot-star";
import { Stars } from "@/components/landing/stars";
import { landingContent } from "@/content/landing";

const accentPhrase = "unbreakable focus";
const accentColor = "#e36745";

const heroImageWidths = [800, 1200, 1600];
/** Tracks the `page-container` gutters and the two-column grid below. */
const heroImageSizes =
  "(min-width: 80rem) 36rem, (min-width: 64rem) calc(55.5vw - 5.8rem), (min-width: 40rem) calc(100vw - 5rem), calc(100vw - 3rem)";

function heroImageSrcSet(format: "avif" | "webp") {
  return heroImageWidths.map((w) => `/hero/devices-platform-${w}.${format} ${w}w`).join(", ");
}

function TitleLine({ line }: { line: string }) {
  const index = line.indexOf(accentPhrase);
  if (index === -1) return line;

  return (
    <>
      {line.slice(0, index)}
      <span style={{ color: accentColor }}>{line.slice(index)}</span>
    </>
  );
}

export function LandingHero() {
  const { heroEyebrow, headline, supporting, cta, reviews } = landingContent;
  const lines = headline.split("\n");

  return (
    <section className="overflow-hidden bg-white text-[#1a1a1a] [color-scheme:light]">
      <div className="page-container grid grid-cols-1 items-center gap-10 pb-12 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:pb-16 lg:pt-0 xl:gap-14">
        <div className="min-w-0 max-w-xl">
          <EyebrowBadge className="hero-rise">{heroEyebrow}</EyebrowBadge>

          <h1 className="hero-rise hero-rise-delay-1 mt-5 w-full font-display text-[min(1.95rem,calc((100vw-3.25rem)/11.7))] font-semibold leading-[1.15] tracking-tight text-[#1a1a1a] sm:text-[clamp(1.95rem,2.25vw,2.4rem)]">
            {lines.map((line) => (
              <span key={line} className="block whitespace-nowrap sm:whitespace-normal">
                <TitleLine line={line} />
              </span>
            ))}
          </h1>

          <p className="hero-rise hero-rise-delay-2 mt-4 max-w-xl text-[14.5px] leading-relaxed text-[#5c5c5c]">
            {supporting}
          </p>

          <div className="hero-rise hero-rise-delay-3 mt-8 flex flex-row flex-wrap items-start gap-x-3 gap-y-3 sm:gap-6">
            <div className="flex shrink-0 flex-col items-center gap-1.5">
              <Link
                href={cta.href}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-[2px] bg-[#FA5027] px-4 text-[14px] font-medium text-white outline-none transition-colors hover:bg-[#e1461c] focus-visible:ring-2 focus-visible:ring-[#FA5027]/50 sm:px-5 sm:text-[15px]"
              >
                {cta.heroLabel}
                <ChevronRight className="size-4" aria-hidden />
              </Link>
              <p className="text-[12.5px] leading-none text-[#6b6b6b]">{cta.heroNote}</p>
            </div>
            <div className="flex h-10 shrink-0 items-center gap-2 sm:gap-3">
              <TrustpilotStar className="size-7 shrink-0 sm:size-8" />
              <div>
                <div className="flex items-center gap-1 leading-none">
                  <span className="text-[15px] font-semibold leading-none text-[#1a1a1a] sm:text-[17px]">
                    {reviews.rating}/{reviews.ratingMax}
                  </span>
                  <Stars className="size-3.5 sm:size-4" />
                </div>
                <p className="mt-0.5 text-[12px] leading-none text-[#6b6b6b] sm:text-[13px]">
                  Based on <span className="font-semibold text-[#1a1a1a]">{reviews.reviewCount}</span>{" "}
                  reviews
                </p>
              </div>
            </div>
          </div>
        </div>

        {/*
          The artwork's background is pure white so it blends into the section. On lg it sits
          flush against the header; the negative margin trims the few white rows above the red
          panel in the files so the panel meets the header line. The red back panel ends at
          97.49% of the image width (the platforms overhang past it), so the shift puts the
          panel's right edge on the container edge, in line with the header's CTA button.
        */}
        <picture className="hero-rise hero-rise-delay-2 block min-w-0 lg:translate-x-[2.51%] lg:self-start lg:overflow-hidden">
          <source type="image/avif" srcSet={heroImageSrcSet("avif")} sizes={heroImageSizes} />
          <img
            src="/hero/devices-platform-1200.webp"
            srcSet={heroImageSrcSet("webp")}
            sizes={heroImageSizes}
            alt="The ReclaimYourBrain app running a focus session on a phone and a desktop monitor"
            width={1600}
            height={1448}
            fetchPriority="high"
            className="h-auto w-full lg:-mt-[0.3%]"
          />
        </picture>
      </div>
    </section>
  );
}
