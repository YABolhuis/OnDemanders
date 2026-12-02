import { ChevronDown } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";
import { landingContent } from "@/content/landing";

export function Faq() {
  const { eyebrow, heading, intro, items } = landingContent.faq;

  return (
    <section id="faq" className="page-container grid gap-12 pb-24 pt-24 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} align="left" />

      <div className="border-t border-[#e9e9e9]">
        {items.map((item, index) => (
          // A shared `name` makes the browser keep only one answer open at a time.
          <details
            key={item.question}
            name="faq"
            open={index === 0}
            className="group border-b border-[#e9e9e9]"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[15px] font-medium text-[#1a1a1a] outline-none focus-visible:ring-2 focus-visible:ring-[#e36745]/40 [&::-webkit-details-marker]:hidden">
              {item.question}
              <ChevronDown
                className="size-4 shrink-0 text-[#5c5c5c] transition-transform group-open:rotate-180"
                aria-hidden
              />
            </summary>
            <p className="-mt-1 max-w-xl pb-5 text-[13.5px] leading-relaxed text-[#6b6b6b]">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
