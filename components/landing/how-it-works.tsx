import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { landingContent } from "@/content/landing";

export function HowItWorks() {
  const { eyebrow, headingLead, headingAccent, intro, steps } = landingContent.howItWorks;
  const { cta } = landingContent;

  return (
    <section className="page-container pb-24 pt-8">
      <div className="red-wash relative overflow-hidden rounded-[10px] p-4 shadow-[0_14px_36px_rgba(120,16,16,0.18)] sm:p-7">
        <span className="red-wash-grain pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative divide-y divide-white/15 overflow-hidden rounded-[4px] border border-white/15 bg-black/[0.06] lg:grid lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          <div className="flex flex-col justify-between gap-12 px-6 py-7 text-white sm:px-9 sm:py-8">
            <div>
              <span className="inline-flex w-fit items-center gap-2 rounded-[3px] border border-white/20 bg-black/10 px-2.5 py-1 font-mono text-[12px] uppercase tracking-[0.08em] text-white">
                <span className="size-1.5 rounded-full bg-[#ff6a45]" aria-hidden />
                {eyebrow}
              </span>

              <h2 className="mt-10 text-[clamp(1.6rem,2.4vw,2rem)] font-medium leading-[1.15] tracking-tight sm:mt-14">
                {headingLead} {headingAccent}
              </h2>

              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/90 sm:text-[16px]">{intro}</p>
            </div>

            <Link
              href={cta.href}
              className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-[3px] bg-[#006239] px-5 text-[15px] font-medium text-white outline-none transition-colors hover:bg-[#005530] focus-visible:ring-2 focus-visible:ring-white/70"
            >
              {cta.label}
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          </div>

          <ol className="flex h-full flex-col divide-y divide-white/15 text-white">
            {steps.map((step, index) => (
              <li key={step.title} className="flex flex-1 items-start gap-5 px-5 py-6 sm:gap-9 sm:py-7">
                <span className="flex h-7 w-9 shrink-0 items-center justify-center rounded-[3px] border border-white/20 bg-white/10 text-[13px] tabular-nums text-white/85">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="max-w-sm">
                  <h3 className="text-[16px] font-semibold leading-snug">{step.title}</h3>
                  <p className="mt-1 text-[14px] leading-relaxed text-white/90">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
