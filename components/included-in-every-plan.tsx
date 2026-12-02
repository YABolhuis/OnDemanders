import { GreenCheck } from "@/components/landing/green-check";

const features = [
  "Unlimited Devices",
  "Block Domains & Subdomains",
  "Block Applications",
  "Conditional Blocking",
  "Schedules & Daily Limits",
  "Daily Pauses",
  "Whitelisting & Blacklisting",
  "Anti-Bypass Protection",
];

/**
 * Feature box under the pricing cards. Pass the same `wide` as the table above it.
 */
export function IncludedInEveryPlan({ wide = false }: { wide?: boolean }) {
  return (
    <div className={`mt-3 grid w-full gap-6 rounded-[12px] border border-white/[0.08] bg-[#1e1e1e] py-7 ${wide ? "" : "max-w-[960px]"} md:grid-cols-3 md:gap-0`}>
      <h3 className="px-5 font-display text-[22px] font-medium leading-tight tracking-tight text-[#f4f4f4] md:max-w-[190px]">
        Included in every plan
      </h3>
      <ul className="grid grid-flow-row gap-y-3 px-5 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-4 sm:gap-x-10 md:col-span-2 md:gap-x-0 md:px-0">
        {features.map((feature) => (
          <li key={feature} className="flex items-center gap-3 text-[14px] text-[#c8c8c8] md:px-5">
            <GreenCheck className="size-4" />
            {feature}
          </li>
        ))}
      </ul>
    </div>
  );
}
