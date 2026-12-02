/** Trustpilot's star, drawn on a 24×24 grid; the lower right leg is a separate piece. */
export const TRUSTPILOT_STAR_BODY =
  "M24 9.286h-9.18L12 .643 9.18 9.286H0l7.429 5.357-2.821 8.643 7.429-5.357 4.571-3.286L24 9.286z";
export const TRUSTPILOT_STAR_LEG = "M12 17.964l5.214-1.321 2.179 6.714L12 17.964z";
const TRUSTPILOT_STAR_FOLD = "M12 17.964l4.608-3.321.606 2z";

export const TRUSTPILOT_GREEN = "#00B67A";

export function TrustpilotStar({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path fill={TRUSTPILOT_GREEN} d={TRUSTPILOT_STAR_BODY} />
      <path fill={TRUSTPILOT_GREEN} d={TRUSTPILOT_STAR_LEG} />
      <path fill="#005128" d={TRUSTPILOT_STAR_FOLD} />
    </svg>
  );
}
