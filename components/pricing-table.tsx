import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { ONBOARDING_PATH, SUBSCRIBE_PATH } from "@/lib/auth-routes";
import type { PlanId } from "@/lib/payment-links";

type Tone = "monthly" | "yearly" | "lifetime";

const plans: readonly {
  id: PlanId;
  name: string;
  price: string;
  cadence: string;
  cta: string;
  tone: Tone;
  /** The filled red button. Only the middle card uses it. */
  highlighted: boolean;
  popular: boolean;
  /** Shown after the cadence, on the same line. */
  billing?: string;
}[] = [
  {
    id: "monthly",
    name: "Monthly",
    price: "€11.65",
    cadence: "/per month",
    cta: "Get started",
    tone: "monthly",
    highlighted: false,
    popular: false,
  },
  {
    id: "yearly",
    name: "Yearly",
    price: "€8.74",
    cadence: "per month",
    cta: "Get started",
    tone: "yearly",
    highlighted: true,
    popular: true,
    billing: "€104.88 billed yearly",
  },
  {
    id: "lifetime",
    name: "Lifetime",
    price: "€212.47",
    cadence: "one-time payment",
    cta: "Get started",
    tone: "lifetime",
    highlighted: false,
    popular: false,
  },
] as const;

/**
 * The three-card pricing table. Amounts are fixed here and this page does not call Stripe, so keep
 * them in step with the Payment Links. With `checkout` the buttons lead to the links; without it
 * (the landing page) they lead to the Get Started pages, whose sign-up ends on the plans page with
 * `checkout` set. Only that page sends anyone to Stripe. `wide` drops the 960px cap so the table
 * spans the full page container, like the other landing sections.
 */
export function PricingTable({ checkout = false, wide = false }: { checkout?: boolean; wide?: boolean }) {
  return (
    <div className={`grid w-full grid-cols-1 md:grid-cols-3 ${wide ? "" : "max-w-[960px]"}`}>
      {plans.map((plan, index) => (
        <article
          key={plan.id}
          className={`flex flex-col border border-[#e3e3e3] bg-white px-5 pb-5 pt-[18px] ${
            index < plans.length - 1 ? "border-b-0 md:border-b md:border-r-0" : ""
          }`}
        >
          <header className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <PlanMark tone={plan.tone} />
              <h2 className="text-[15px] font-semibold leading-none tracking-tight text-[#1a1a1a]">
                {plan.name}
              </h2>
            </div>
            {plan.popular ? (
              <span className="rounded-[4px] bg-[#fff1ea] px-2 py-[5px] text-[10px] font-semibold uppercase leading-none tracking-[0.04em] text-[#e15b4a]">
                Popular
              </span>
            ) : null}
          </header>

          <p className="mt-5 text-[32px] font-semibold leading-none tracking-tight text-[#151515]">
            {plan.price}
          </p>
          <p className="mt-1.5 text-[13px] leading-none text-[#9a9a9a]">
            {plan.cadence}
            {plan.billing ? <span className="text-[#5c5c5c]"> · {plan.billing}</span> : null}
          </p>

          {checkout ? (
            // A plain link: /subscribe is a route handler that leaves for Stripe, nothing to prefetch.
            <a href={`${SUBSCRIBE_PATH}/${plan.id}`} className={ctaClass(plan.highlighted)}>
              {plan.cta}
              <ChevronRight className="size-3.5" strokeWidth={2.25} aria-hidden />
            </a>
          ) : (
            <Link href={ONBOARDING_PATH} className={ctaClass(plan.highlighted)}>
              {plan.cta}
              <ChevronRight className="size-3.5" strokeWidth={2.25} aria-hidden />
            </Link>
          )}
        </article>
      ))}
    </div>
  );
}

function ctaClass(highlighted: boolean) {
  return highlighted
    ? "mt-6 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-[2px] bg-[#ff542a] text-[13.5px] font-medium text-white outline-none transition-colors hover:bg-[#f04820] focus-visible:ring-2 focus-visible:ring-[#ff542a]/50"
    : "mt-6 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-[2px] bg-[#f0f0f0] text-[13.5px] font-medium text-[#1a1a1a] outline-none transition-colors hover:bg-[#e6e6e6] focus-visible:ring-2 focus-visible:ring-[#1a1a1a]/20";
}

function PlanMark({ tone }: { tone: Tone }) {
  const fill = tone === "yearly" ? "#f08a32" : tone === "monthly" ? "#3b88c4" : "#6d5bd0";

  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden className="shrink-0">
      <rect width="18" height="18" rx="4" fill={fill} />
      <rect x="4.2" y="6.4" width="9.6" height="7.2" rx="1.6" fill="#fff" />
      <circle cx="7.2" cy="9.5" r="1" fill={fill} />
      <circle cx="10.8" cy="9.5" r="1" fill={fill} />
      <rect x="7.4" y="3.6" width="3.2" height="2.6" rx="0.8" fill="#fff" />
    </svg>
  );
}
