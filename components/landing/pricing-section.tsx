import { IncludedInEveryPlan } from "@/components/included-in-every-plan";
import { SectionHeading } from "@/components/landing/section-heading";
import { PricingTable } from "@/components/pricing-table";
import { landingContent } from "@/content/landing";

export function PricingSection() {
  const { eyebrow, heading, intro } = landingContent.pricing;

  return (
    <section id="pricing" className="page-container pb-20 pt-24">
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} onDark />

      <div className="mt-12 flex flex-col items-center">
        <PricingTable wide />
        <IncludedInEveryPlan wide />
      </div>
    </section>
  );
}
