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
      <section className="bg-[#171717] [color-scheme:dark]" aria-label="What you get back">
        <div className="page-container pb-6 pt-36 md:pt-40 lg:pt-44">
          <ul className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
            {habitLogos.map((Logo, index) => (
              <li
                key={index}
                className="flex h-[108px] shrink-0 basis-[44%] snap-start items-center justify-center rounded-[2px] bg-[#171717] px-4 sm:h-[120px] sm:basis-auto lg:h-[148px]"
              >
                <Logo />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[#171717] text-[#f4f4f4] [color-scheme:dark]">
        <div className="page-container py-16 sm:py-20">
          <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} align="left" onDark />

          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, index) => {
              const Icon = itemIcons[index];

              return (
                <li key={item.title} className="rounded-[12px] border border-white/[0.08] bg-[#1e1e1e] px-6 pb-7 pt-6">
                  <span className="relative block size-10" aria-hidden>
                    <span className="absolute bottom-0 right-0 size-8 rounded-full bg-[#fdeee9]" />
                    <Icon className="relative size-7 text-[#f2502b]" strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-8 font-display text-[17px] font-medium tracking-tight text-[#f4f4f4]">
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-[18rem] text-[13.5px] leading-relaxed text-[#c8c8c8]">{item.body}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </>
  );
}
