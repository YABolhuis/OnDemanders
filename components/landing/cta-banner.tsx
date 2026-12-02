import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { landingContent } from "@/content/landing";

type CtaAction = { label: string; href: string };

/** The closing call to action at the bottom of the landing page, and of /plans with its own `action`. */
export function CtaBanner({ action = landingContent.ctaBanner.secondary }: { action?: CtaAction }) {
  const { eyebrow, heading } = landingContent.ctaBanner;

  return (
    <section className="page-container pb-16">
      <div className="relative overflow-hidden rounded-[6px] bg-[#e36745] px-8 py-12 sm:px-12 sm:py-14 lg:flex lg:items-end lg:justify-between lg:gap-12">
        <span
          className="pointer-events-none absolute -right-24 -top-24 size-[420px] rounded-full border-[40px] border-white/[0.06]"
          aria-hidden
        />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-[3px] border border-white/40 bg-white/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-white">
            <span className="size-1.5 rounded-full bg-white" aria-hidden />
            {eyebrow}
          </span>

          <h2 className="mt-5 font-display text-[clamp(1.9rem,3.6vw,2.9rem)] font-medium leading-[1.12] tracking-tight text-white">
            {heading.split("\n").map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>
        </div>

        <div className="relative mt-10 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
          <Link
            href={action.href}
            className="inline-flex h-10 items-center gap-1 rounded-[2px] bg-[#006239] px-4 text-[14px] font-medium text-white outline-none transition-colors hover:bg-[#005530] focus-visible:ring-2 focus-visible:ring-white/70"
          >
            {action.label}
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
