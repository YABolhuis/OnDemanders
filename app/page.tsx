import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { CoreFeatures } from "@/components/landing/core-features";
import { CtaBanner } from "@/components/landing/cta-banner";
import { LandingFooter } from "@/components/landing/landing-footer";
import { Faq } from "@/components/landing/faq";
import { LandingHero } from "@/components/landing/hero";
import { FeatureRows } from "@/components/landing/feature-rows";
import { HowItWorks } from "@/components/landing/how-it-works";
import { PricingSection } from "@/components/landing/pricing-section";
import { ReviewsCarousel } from "@/components/landing/reviews-carousel";
import { SectionDivider } from "@/components/landing/section-divider";
import { UseCases } from "@/components/landing/use-cases";
import { HomeHeader } from "@/components/public-header";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const siteTitle =
  "ReclaimYourBrain - From digital distraction to deep, unbreakable focus.";
const siteDescription =
  "Every day, algorithms steal your attention, energy, and goals. Take back control with our advanced blocking system built to break unhealthy digital habits.";

export const metadata: Metadata = {
  title: { absolute: siteTitle },
  description: siteDescription,
  openGraph: {
    title: siteTitle,
    description: siteDescription,
  },
};

export default function LandingPage() {
  return (
    <div
      className={`${manrope.variable} ryb-landing min-h-svh bg-[#171717] font-sans text-[15px] text-[#d4d4d4] [color-scheme:dark]`}
    >
      <HomeHeader />
      <LandingHero />
      <UseCases />
      <SectionDivider className="border-white/[0.08]" />
      <FeatureRows />
      <CoreFeatures />
      <PricingSection />
      <HowItWorks />
      <ReviewsCarousel />
      <SectionDivider className="border-white/[0.08]" />
      <Faq />
      <CtaBanner />
      <LandingFooter />
    </div>
  );
}
