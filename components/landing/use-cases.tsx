import { habitLogos } from "@/components/landing/habit-logos";
import { landingContent } from "@/content/landing";

const iconStroke = "#f2502b";

function StatIcon({ name }: { name: (typeof landingContent.stats)[number]["icon"] }) {
  if (name === "grid") {
    return (
      <svg viewBox="0 0 32 32" className="size-7" fill="none" aria-hidden>
        <rect x="3" y="3.5" width="9" height="9" rx="1.6" stroke={iconStroke} strokeWidth="1.7" />
        <rect x="15" y="3.5" width="9" height="9" rx="1.6" stroke={iconStroke} strokeWidth="1.7" />
        <rect x="3" y="15.5" width="9" height="9" rx="1.6" stroke={iconStroke} strokeWidth="1.7" />
        <path
          d="M19.5 17.5v9.2m0 0 3.2-3.2m-3.2 3.2-3.2-3.2"
          stroke={iconStroke}
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (name === "network") {
    return (
      <svg viewBox="0 0 32 32" className="size-7" fill="none" aria-hidden>
        <path
          d="M10 8.5 16 16m6-7.5L16 16m-6 7.5L16 16m6 7.5L16 16"
          stroke={iconStroke}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="10" cy="8.5" r="2.3" stroke={iconStroke} strokeWidth="1.7" />
        <circle cx="22" cy="8.5" r="2.3" stroke={iconStroke} strokeWidth="1.7" />
        <circle cx="10" cy="23.5" r="2.3" stroke={iconStroke} strokeWidth="1.7" />
        <circle cx="22" cy="23.5" r="2.3" stroke={iconStroke} strokeWidth="1.7" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 32 32" className="size-7" fill="none" aria-hidden>
      <path
        d="M5.5 14.2 15 6.2l9.5 8"
        stroke={iconStroke}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 13.2V24h7.2M22 16.4V24h-4.2"
        stroke={iconStroke}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24.2 8.2v7.4m0 0 2.6-2.6m-2.6 2.6-2.6-2.6"
        stroke={iconStroke}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function UseCases() {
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

      <section className="bg-[#171717] text-[#f4f4f4] [color-scheme:dark]" aria-label="Results">
        <div className="page-container py-16 sm:py-20">
          <ul className="grid overflow-hidden rounded-[12px] border border-white/[0.08] bg-[#1e1e1e] sm:grid-cols-3">
            {landingContent.stats.map((stat) => (
              <li
                key={stat.value}
                className="px-6 py-8 sm:px-8 [&:not(:first-child)]:border-t [&:not(:first-child)]:border-white/[0.08] sm:[&:not(:first-child)]:border-l sm:[&:not(:first-child)]:border-t-0"
              >
                <span className="relative grid size-10 place-items-center">
                  <span className="absolute size-9 rounded-full bg-[#f2502b]/20" aria-hidden />
                  <StatIcon name={stat.icon} />
                </span>
                <p className="mt-8 font-display text-[28px] font-semibold leading-none tracking-tight text-[#f4f4f4]">
                  {stat.value}
                </p>
                <p className="mt-3 max-w-[18rem] text-[14px] leading-relaxed text-[#c8c8c8]">{stat.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
