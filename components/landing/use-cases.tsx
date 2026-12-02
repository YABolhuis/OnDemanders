import { Dices, MessageSquareMore, ShieldCheck, ShoppingCart } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";
import { habitLogos } from "@/components/landing/habit-logos";
import { landingContent } from "@/content/landing";

/** One icon per habit, in the same order as `landingContent.useCases.items`. */
const itemIcons = [MessageSquareMore, ShoppingCart, ShieldCheck, Dices];

export function UseCases() {
  const { eyebrow, heading, intro, items } = landingContent.useCases;

  return (
    <>
      <section className="white-to-gray-fade [color-scheme:light]" aria-label="What you get back">
        <div className="page-container pb-6 pt-36 md:pt-40 lg:pt-44">
          <ul className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
            {habitLogos.map((Logo, index) => (
              <li
                key={index}
                className="flex h-[108px] shrink-0 basis-[44%] snap-start items-center justify-center rounded-[2px] bg-white px-4 sm:h-[120px] sm:basis-auto lg:h-[148px]"
              >
                <Logo />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white text-[#1a1a1a] [color-scheme:light]">
        <div className="page-container py-16 sm:py-20">
          <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} align="left" />

          {/* The 1px gaps over the gray list background draw the dividers between cards. */}
          <ul className="mt-10 grid gap-px border border-[#e5e5e5] bg-[#e5e5e5] sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, index) => {
              const Icon = itemIcons[index];

              return (
                <li key={item.title} className="bg-white px-6 pb-7 pt-6">
                  <span className="relative block size-10" aria-hidden>
                    <span className="absolute bottom-0 right-0 size-8 rounded-full bg-[#fdeee9]" />
                    <Icon className="relative size-7 text-[#f2502b]" strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-8 font-display text-[17px] font-medium tracking-tight text-[#1a1a1a]">
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-[18rem] text-[13.5px] leading-relaxed text-[#6b6b6b]">{item.body}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </>
  );
}
