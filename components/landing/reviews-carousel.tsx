"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TrustpilotStar } from "@/components/landing/trustpilot-star";
import { SectionHeading } from "@/components/landing/section-heading";
import { Stars } from "@/components/landing/stars";
import { landingContent } from "@/content/landing";

const CARD_GAP = 16;

export function ReviewsCarousel() {
  const trackRef = useRef<HTMLUListElement>(null);
  const { eyebrow, heading, intro, items } = landingContent.reviewsCarousel;

  function step(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;

    const card = track.firstElementChild;
    const distance = card ? card.getBoundingClientRect().width + CARD_GAP : track.clientWidth;
    track.scrollBy({ left: direction * distance, behavior: "smooth" });
  }

  return (
    <section className="bg-[#171717]">
      <div className="page-container pb-24 pt-20">
        <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} onDark />

        <ul
          ref={trackRef}
          className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((review) => (
            <li
              key={review.quote}
              className="flex shrink-0 basis-[88%] snap-start flex-col rounded-[12px] border border-white/[0.08] bg-[#1e1e1e] p-7 sm:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-2rem)/3)]"
            >
              <div className="flex items-center gap-2.5">
                <TrustpilotStar className="size-5" />
                <Stars className="size-3.5" />
              </div>

              <blockquote className="mt-6 text-[15px] font-medium leading-relaxed text-[#f4f4f4]">
                &ldquo;{review.quote}&rdquo;
              </blockquote>

              <div className="mt-auto flex items-center gap-3 pt-10">
                <span className="block size-9 shrink-0 rounded-full bg-white/15" aria-hidden />
                <div>
                  <p className="text-[13.5px] font-semibold leading-tight text-[#f4f4f4]">
                    {review.name}
                  </p>
                  {review.role ? (
                    <p className="mt-0.5 text-[12.5px] leading-tight text-[#c8c8c8]">{review.role}</p>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex justify-center gap-2">
          <ArrowButton direction={-1} onClick={step} />
          <ArrowButton direction={1} onClick={step} />
        </div>
      </div>
    </section>
  );
}

function ArrowButton({
  direction,
  onClick,
}: {
  direction: -1 | 1;
  onClick: (direction: -1 | 1) => void;
}) {
  const Icon = direction === -1 ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={() => onClick(direction)}
      aria-label={direction === -1 ? "Previous reviews" : "Next reviews"}
      className="flex size-9 items-center justify-center rounded-[2px] bg-[#006239] text-white outline-none transition-colors hover:bg-[#005530] focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2"
    >
      <Icon className="size-4" aria-hidden />
    </button>
  );
}
