import { Check } from "lucide-react";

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
 * Feature box under the pricing table, on the landing page and on /plans. It has no top border
 * because it closes off the table. From md up its columns have no gap and the cards' own padding,
 * so the heading and the two feature columns start where the three plan cards' content starts.
 * Pass the same `wide` as the table above it.
 */
export function IncludedInEveryPlan({ wide = false }: { wide?: boolean }) {
  return (
    <div className={`grid w-full gap-6 ${wide ? "" : "max-w-[960px]"} border border-t-0 border-white/15 bg-[#171717] py-7 md:grid-cols-3 md:gap-0`}>
      <h3 className="px-5 font-display text-[22px] font-medium leading-tight tracking-tight text-[#f4f4f4] md:max-w-[190px]">
        Included in every plan
      </h3>
      <ul className="grid grid-flow-row gap-y-3 px-5 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-4 sm:gap-x-10 md:col-span-2 md:gap-x-0 md:px-0">
        {features.map((feature) => (
          <li key={feature} className="flex items-center gap-3 text-[14px] text-[#c8c8c8] md:px-5">
            <Check className="size-4 shrink-0 text-[#9a9a9a]" strokeWidth={1.75} aria-hidden />
            {feature}
          </li>
        ))}
      </ul>
    </div>
  );
}
