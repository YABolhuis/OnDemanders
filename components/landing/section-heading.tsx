import { EyebrowBadge } from "@/components/landing/eyebrow-badge";

/** Eyebrow badge, heading and intro shared by the light landing sections. Newlines in `heading` break it into lines. */
export function SectionHeading({
  eyebrow,
  heading,
  intro,
  align = "center",
}: {
  eyebrow: string;
  heading: string;
  intro: string;
  align?: "center" | "left";
}) {
  return (
    <div className={`flex flex-col ${align === "center" ? "items-center text-center" : "items-start"}`}>
      <EyebrowBadge>{eyebrow}</EyebrowBadge>

      <h2 className="mt-5 font-display text-[clamp(1.75rem,3vw,2.35rem)] font-medium leading-[1.15] tracking-tight text-[#1a1a1a]">
        {heading.split("\n").map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </h2>

      <p className="mt-3 max-w-md text-pretty text-[13.5px] leading-relaxed text-[#6b6b6b]">{intro}</p>
    </div>
  );
}
