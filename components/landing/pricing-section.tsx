import { IncludedInEveryPlan } from "@/components/included-in-every-plan";
import { KlussenPricing } from "@/components/landing/klussen-pricing";
import { SectionHeading } from "@/components/landing/section-heading";
import { landingContent } from "@/content/landing";

export function PricingSection() {
  const { eyebrow, heading, intro } = landingContent.pricing;

  return (
    <section id="pricing" className="page-container pb-20 pt-24">
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} onDark />

      <div className="mt-12 flex flex-col items-center">
        <KlussenPricing />
        <IncludedInEveryPlan wide />
      </div>
    </section>
  );
}
