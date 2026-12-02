import {
  TRUSTPILOT_GREEN,
  TRUSTPILOT_STAR_BODY,
  TRUSTPILOT_STAR_LEG,
} from "@/components/landing/trustpilot-star";

/** Five Trustpilot rating squares: a white star on each green square. */
export function Stars({ className = "size-4" }: { className?: string }) {
  return (
    <span className="flex gap-[2px]" aria-hidden>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} className={className} viewBox="0 0 24 24">
          <rect width="24" height="24" fill={TRUSTPILOT_GREEN} />
          <g fill="#fff" transform="translate(4.8 4.8) scale(0.6)">
            <path d={TRUSTPILOT_STAR_BODY} />
            <path d={TRUSTPILOT_STAR_LEG} />
          </g>
        </svg>
      ))}
    </span>
  );
}
