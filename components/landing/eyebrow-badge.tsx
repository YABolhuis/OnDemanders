import type { ReactNode } from "react";

/** Square, monospace eyebrow badge with an accent dot, used above the light landing headings. */
export function EyebrowBadge({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-[3px] border border-[#e3e3e3] bg-white px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#1a1a1a] ${className}`}
    >
      <span className="size-1.5 rounded-full bg-[#e36745]" aria-hidden />
      {children}
    </span>
  );
}
