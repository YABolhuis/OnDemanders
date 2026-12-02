/** Simple green check stroke, matching the landing's check style. */
export function GreenCheck({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" aria-hidden>
      <path
        d="M4.8 12.4 9.3 16.9 19.2 7"
        stroke="#3ECE8D"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
