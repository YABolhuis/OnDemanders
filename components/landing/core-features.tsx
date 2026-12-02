import { Lock, ShieldBan } from "lucide-react";
import type { CSSProperties } from "react";
import { AndroidLogo } from "@/components/landing/android-logo";
import {
  ChromebookLogo,
  IosLogo,
  LinuxLogo,
  MacOsLogo,
} from "@/components/landing/platform-logos";
import { WindowsLogo } from "@/components/landing/windows-logo";
import { SectionHeading } from "@/components/landing/section-heading";
import { landingContent } from "@/content/landing";

/** One icon per highlight, in the same order as `landingContent.coreFeatures.highlights`. */
const highlightIcons = [Lock, ShieldBan];

const platforms = [
  { name: "Windows", Logo: WindowsLogo, comingSoon: false },
  { name: "Android", Logo: AndroidLogo, comingSoon: false },
  { name: "macOS", Logo: MacOsLogo, comingSoon: true },
  { name: "iOS", Logo: IosLogo, comingSoon: true },
  { name: "Linux", Logo: LinuxLogo, comingSoon: true },
  { name: "Chromebook", Logo: ChromebookLogo, comingSoon: true },
] as const;

export function CoreFeatures() {
  const { eyebrow, heading, intro, highlights } = landingContent.coreFeatures;

  return (
    <section className="page-container pt-24">
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} onDark />

      <div className="mt-14 grid border-y border-[#e9e9e9] md:grid-cols-2">
        {highlights.map((highlight, index) => {
          const Icon = highlightIcons[index];

          return (
            <div
              key={highlight.title}
              className={`flex flex-col pt-8 ${
                index === 0
                  ? "md:pr-8"
                  : "border-t border-[#e9e9e9] md:border-l md:border-t-0 md:pl-8"
              }`}
            >
              {/* Grows so the artwork below sits at the bottom and both cells line up when one text wraps longer. */}
              <div className="flex-1 pb-8">
                <div className="flex items-center gap-2.5">
                  <Icon className="size-[18px] text-[#f4f4f4]" strokeWidth={1.75} aria-hidden />
                  <h3 className="font-display text-[17px] font-medium tracking-tight text-[#f4f4f4]">
                    {highlight.title}
                  </h3>
                </div>

                <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-[#c8c8c8]">
                  {highlight.body}
                </p>
              </div>

              <div className="flex aspect-[16/9] items-center justify-center bg-[linear-gradient(to_bottom,#f5f5f5,#ffffff)]">
                {/* Shown at `width` from md up (its native size or half of a 2x file, so it stays sharp) and at
                    two thirds of it on phones, where the stacked cells make it look large; multiply blends a
                    white backdrop into the gradient. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={highlight.image.src}
                  alt={highlight.image.alt}
                  width={highlight.image.width}
                  height={highlight.image.height}
                  style={{ "--width": `${highlight.image.width}px` } as CSSProperties}
                  className="h-auto w-[calc(var(--width)*2/3)] mix-blend-multiply md:w-(--width)"
                />
              </div>
            </div>
          );
        })}
      </div>

      <ul className="grid grid-cols-3 justify-items-center gap-x-4 gap-y-8 py-10 sm:grid-cols-6">
        {platforms.map(({ name, Logo, comingSoon }) => (
          <li key={name} className="flex flex-col items-center gap-2.5">
            <Logo className={`size-11 ${comingSoon ? "opacity-30" : ""}`} />
            <span className="text-center text-[13px] font-medium leading-none text-[#f4f4f4]">{name}</span>
            {comingSoon ? (
              <span className="-mt-1.5 text-center text-[11px] font-medium leading-none text-[#c8c8c8]">
                (Coming soon)
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
