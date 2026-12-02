import { habitLogos } from "@/components/landing/habit-logos";
import { SectionHeading } from "@/components/landing/section-heading";
import { landingContent } from "@/content/landing";

const iconFill = "#f2502b";

/** Traced from the bedrijven reference so the glyphs keep the stats-row orange, pixel-cut style. */
const iconPaths = {
  tag: {
    viewBox: "0 0 328 320",
    d: "M 160 28 L 160 40 156 40 L 152 40 152 44 L 152 48 144 48 L 136 48 136 56 L 136 64 128 64 L 120 64 120 72 L 120 80 112 80 L 104 80 104 88 L 104 96 100 96 L 96 96 96 100 L 96 104 88 104 L 80 104 80 112 L 80 120 76 120 L 72 120 72 124 L 72 128 64 128 L 56 128 56 136 L 56 144 48 144 L 40 144 40 156 L 40 168 28 168 L 16 168 16 184 L 16 200 28 200 L 40 200 40 212 L 40 224 48 224 L 56 224 56 228 L 56 232 60 232 L 64 232 64 236 L 64 240 72 240 L 80 240 80 252 L 80 264 92 264 L 104 264 104 272 L 104 280 112 280 L 120 280 120 284 L 120 288 124 288 L 128 288 128 296 L 128 304 144 304 L 160 304 160 292 L 160 280 172 280 L 184 280 184 272 L 184 264 188 264 L 192 264 192 260 L 192 256 200 256 L 208 256 208 248 L 208 240 216 240 L 224 240 224 232 L 224 224 232 224 L 240 224 240 216 L 240 208 244 208 L 248 208 248 204 L 248 200 256 200 L 264 200 264 192 L 264 184 268 184 L 272 184 272 180 L 272 176 280 176 L 288 176 288 168 L 288 160 292 160 L 296 160 296 156 L 296 152 304 152 L 312 152 312 84 L 312 16 236 16 L 160 16 160 28 M 168 60 L 168 72 160 72 L 152 72 152 80 L 152 88 148 88 L 144 88 144 92 L 144 96 136 96 L 128 96 128 108 L 128 120 116 120 L 104 120 104 132 L 104 144 92 144 L 80 144 80 148 L 80 152 76 152 L 72 152 72 160 L 72 168 60 168 L 48 168 48 176 L 48 184 52 184 L 56 184 56 188 L 56 192 60 192 L 64 192 64 200 L 64 208 72 208 L 80 208 80 220 L 80 232 92 232 L 104 232 104 244 L 104 256 116 256 L 128 256 128 268 L 128 280 144 280 L 160 280 160 268 L 160 256 168 256 L 176 256 176 244 L 176 232 188 232 L 200 232 200 220 L 200 208 212 208 L 224 208 224 200 L 224 192 228 192 L 232 192 232 184 L 232 176 244 176 L 256 176 256 164 L 256 152 268 152 L 280 152 280 136 L 280 120 284 120 L 288 120 288 100 L 288 80 284 80 L 280 80 280 72 L 280 64 284 64 L 288 64 288 56 L 288 48 228 48 L 168 48 168 60 M 216 92 L 216 104 232 104 L 248 104 248 92 L 248 80 232 80 L 216 80 216 92",
  },
  shield: {
    viewBox: "0 0 296 336",
    d: "M 112 28 L 112 40 148 40 L 184 40 184 56 L 184 72 220 72 L 256 72 256 136 L 256 200 268 200 L 280 200 280 124 L 280 48 236 48 L 192 48 192 44 L 192 40 188 40 L 184 40 184 28 L 184 16 148 16 L 112 16 112 28 M 16 124 L 16 200 24 200 L 32 200 32 204 L 32 208 36 208 L 40 208 40 228 L 40 248 52 248 L 64 248 64 260 L 64 272 76 272 L 88 272 88 276 L 88 280 92 280 L 96 280 96 288 L 96 296 108 296 L 120 296 120 308 L 120 320 144 320 L 168 320 168 308 L 168 296 188 296 L 208 296 208 284 L 208 272 216 272 L 224 272 224 264 L 224 256 228 256 L 232 256 232 252 L 232 248 240 248 L 248 248 248 228 L 248 208 236 208 L 224 208 224 224 L 224 240 220 240 L 216 240 216 244 L 216 248 208 248 L 200 248 200 256 L 200 264 196 264 L 192 264 192 268 L 192 272 180 272 L 168 272 168 284 L 168 296 144 296 L 120 296 120 284 L 120 272 108 272 L 96 272 96 260 L 96 248 84 248 L 72 248 72 236 L 72 224 68 224 L 64 224 64 212 L 64 200 60 200 L 56 200 56 204 L 56 208 52 208 L 48 208 48 204 L 48 200 44 200 L 40 200 40 136 L 40 72 76 72 L 112 72 112 60 L 112 48 64 48 L 16 48 16 124",
  },
  return: {
    viewBox: "0 0 312 288",
    d: "M 96 24 L 96 32 92 32 L 88 32 88 36 L 88 40 76 40 L 64 40 64 52 L 64 64 52 64 L 40 64 40 76 L 40 88 28 88 L 16 88 16 100 L 16 112 28 112 L 40 112 40 124 L 40 136 52 136 L 64 136 64 148 L 64 160 76 160 L 88 160 88 164 L 88 168 92 168 L 96 168 96 176 L 96 184 104 184 L 112 184 112 172 L 112 160 104 160 L 96 160 96 148 L 96 136 88 136 L 80 136 80 124 L 80 112 160 112 L 240 112 240 120 L 240 128 244 128 L 248 128 248 132 L 248 136 256 136 L 264 136 264 180 L 264 224 252 224 L 240 224 240 228 L 240 232 244 232 L 248 232 248 236 L 248 240 244 240 L 240 240 240 244 L 240 248 196 248 L 152 248 152 260 L 152 272 200 272 L 248 272 248 264 L 248 256 252 256 L 256 256 256 252 L 256 248 264 248 L 272 248 272 240 L 272 232 276 232 L 280 232 280 228 L 280 224 288 224 L 296 224 296 180 L 296 136 284 136 L 272 136 272 124 L 272 112 264 112 L 256 112 256 108 L 256 104 252 104 L 248 104 248 96 L 248 88 164 88 L 80 88 80 76 L 80 64 88 64 L 96 64 96 52 L 96 40 108 40 L 120 40 120 36 L 120 32 116 32 L 112 32 112 28 L 112 24 116 24 L 120 24 120 20 L 120 16 108 16 L 96 16 96 24",
  },
} as const;

function StatIcon({ name }: { name: keyof typeof iconPaths }) {
  const icon = iconPaths[name];
  const [, , width, height] = icon.viewBox.split(" ").map(Number);

  return (
    <svg viewBox={icon.viewBox} className="size-9" aria-hidden>
      <circle cx={width / 2} cy={height / 2} r={Math.min(width, height) * 0.46} fill={iconFill} opacity="0.14" />
      <path fill={iconFill} fillRule="evenodd" d={icon.d} />
    </svg>
  );
}

export function UseCases() {
  const { eyebrow, heading, intro } = landingContent.statsHeading;

  return (
    <>
      <section className="bg-[#171717] [color-scheme:dark]" aria-label="What you get back">
        <div className="page-container pb-6 pt-36 md:pt-40 lg:pt-44">
          <ul className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
            {habitLogos.map((Logo, index) => (
              <li
                key={index}
                className="flex h-[108px] shrink-0 basis-[44%] snap-start items-center justify-center rounded-[2px] border border-white/[0.08] bg-[#1e1e1e] px-4 sm:h-[120px] sm:basis-auto lg:h-[148px]"
              >
                <Logo />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[#171717] text-[#f4f4f4] [color-scheme:dark]" aria-label="Voor bedrijven">
        <div className="page-container py-16 sm:py-20">
          <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} align="left" onDark />

          <ul className="mt-10 grid border border-white/[0.08] bg-[#1e1e1e] sm:grid-cols-3">
            {landingContent.stats.map((stat) => (
              <li
                key={stat.title}
                className="px-8 pb-8 pt-8 [&:not(:first-child)]:border-t [&:not(:first-child)]:border-white/[0.08] sm:[&:not(:first-child)]:border-l sm:[&:not(:first-child)]:border-t-0"
              >
                <StatIcon name={stat.icon} />
                <p className="mt-[72px] font-display text-[26px] font-bold leading-none tracking-[-0.02em] text-[#f4f4f4]">
                  {stat.title}
                </p>
                <p className="mt-3.5 text-[15px] font-normal leading-[22px] text-[#c2c2c2]">{stat.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
