import { CircleCheck } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";
import { landingContent } from "@/content/landing";

export function FeatureRows() {
  const { eyebrow, heading, intro } = landingContent.featureRowsHeading;

  return (
    <section className="page-container pt-40">
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} onDark />

      {landingContent.featureRows.map((row, index) => {
        const artworkRight = index % 2 === 0;
        const fill = !("image" in row) || "fill" in row.image;

        return (
          <div
            key={row.heading}
            className="grid items-center gap-10 py-16 md:grid-cols-2 lg:gap-16"
          >
            <div className={artworkRight ? undefined : "md:order-2"}>
              <h2 className="text-[18px] font-semibold leading-snug tracking-tight text-[#f4f4f4]">
                {row.heading}
              </h2>

              {"body" in row ? (
                <p className="mt-4 max-w-md text-pretty text-[14.5px] leading-relaxed text-[#c8c8c8]">
                  {row.body}
                </p>
              ) : null}

              <ul className="mt-7 max-w-[26rem] space-y-4">
                {row.items.map((item) => {
                  const label = "label" in item ? item.label : null;

                  return (
                    <li key={item.title} className="flex items-start gap-3 text-[14px]">
                      {row.markers === "check" ? (
                        <CircleCheck
                          className="mt-px size-4 shrink-0 text-gold"
                          strokeWidth={1.75}
                          aria-hidden
                        />
                      ) : (
                        <span
                          className="mt-[7px] size-1.5 shrink-0 rounded-full bg-gold"
                          aria-hidden
                        />
                      )}

                      <div>
                        {label ? (
                          <p className="font-semibold text-[#f4f4f4]">{label}</p>
                        ) : null}
                        <p className={label ? "mt-1 leading-relaxed text-[#c8c8c8]" : "text-[#e4e4e4]"}>
                          {item.title}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/*
              A fill panel bleeds 5% past its column on every side while its image keeps the
              column's 4:3 box, so the panel grows without enlarging the artwork. The backdrop
              matches the artwork's own background so the seam does not show.
            */}
            <div
              className={`flex aspect-[4/3] items-center justify-center overflow-hidden ring-1 ring-[#e9e9e9] ${
                fill ? "-mx-[5%] -my-[3.75%] bg-[#f1efee]" : "rounded-2xl bg-[#f7f7f7]"
              } ${artworkRight ? "" : "md:order-1"}`}
            >
              {"image" in row && "fill" in row.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={row.image.src}
                  alt={row.image.alt}
                  width={row.image.width}
                  height={row.image.height}
                  loading="lazy"
                  className="aspect-[4/3] w-[calc(100%/1.1)] object-cover"
                />
              ) : "image" in row ? (
                // Shown at its native size so it stays sharp; multiply blends a white backdrop into the panel.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={row.image.src}
                  alt={row.image.alt}
                  width={row.image.width}
                  height={row.image.height}
                  className="h-auto mix-blend-multiply"
                />
              ) : null}
            </div>
          </div>
        );
      })}
    </section>
  );
}
