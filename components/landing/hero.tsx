import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { EyebrowBadge } from "@/components/landing/eyebrow-badge";
import { LandingSignupForm } from "@/components/landing/signup-form";
import { TrustpilotStar } from "@/components/landing/trustpilot-star";
import { Stars } from "@/components/landing/stars";
import { landingContent } from "@/content/landing";

const accentPhrase = "unbreakable focus";
const accentColor = "#e36745";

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
    <section className="overflow-hidden bg-[#171717] text-[#f4f4f4] [color-scheme:dark]">
      <div className="page-container grid grid-cols-1 items-center gap-10 pb-14 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,26rem)] lg:gap-16 lg:py-12">
        <div className="min-w-0 max-w-xl">
          <EyebrowBadge className="hero-rise">{heroEyebrow}</EyebrowBadge>

          <h1 className="hero-rise hero-rise-delay-1 mt-5 w-full font-display text-[min(1.95rem,calc((100vw-3.25rem)/11.7))] font-semibold leading-[1.15] tracking-tight text-[#f4f4f4] sm:text-[clamp(1.95rem,2.25vw,2.4rem)]">
            {lines.map((line) => (
              <span key={line} className="block whitespace-nowrap sm:whitespace-normal">
                <TitleLine line={line} />
              </span>
            ))}
          </h1>

          <p className="hero-rise hero-rise-delay-2 mt-4 max-w-xl text-[14.5px] leading-relaxed text-[#c8c8c8]">
            {supporting}
          </p>

          <div className="hero-rise hero-rise-delay-3 mt-8 flex flex-row flex-wrap items-start gap-x-3 gap-y-3 sm:gap-6">
            <div className="flex shrink-0 flex-col items-center gap-1.5">
              <Link
                href={cta.href}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-[2px] bg-[#006239] px-4 text-[14px] font-medium text-white outline-none transition-colors hover:bg-[#005530] focus-visible:ring-2 focus-visible:ring-white/70 sm:px-5 sm:text-[15px]"
              >
                {cta.heroLabel}
                <ChevronRight className="size-4" aria-hidden />
              </Link>
              <p className="text-[12.5px] leading-none text-[#c8c8c8]">{cta.heroNote}</p>
            </div>
            <div className="flex h-10 shrink-0 items-center gap-2 sm:gap-3">
              <TrustpilotStar className="size-7 shrink-0 sm:size-8" />
              <div>
                <div className="flex items-center gap-1 leading-none">
                  <span className="text-[15px] font-semibold leading-none text-[#f4f4f4] sm:text-[17px]">
                    {reviews.rating}/{reviews.ratingMax}
                  </span>
                  <Stars className="size-3.5 sm:size-4" />
                </div>
                <p className="mt-0.5 text-[12px] leading-none text-[#c8c8c8] sm:text-[13px]">
                  Based on <span className="font-semibold text-[#f4f4f4]">{reviews.reviewCount}</span>{" "}
                  reviews
                </p>
              </div>
            </div>
          </div>
        </div>

        <LandingSignupForm />
      </div>
    </section>
  );
}
