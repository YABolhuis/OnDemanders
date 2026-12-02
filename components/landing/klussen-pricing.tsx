import { ChevronRight } from "lucide-react";
import Link from "next/link";

const checks = [
  "Direct contact met de opdrachtgever",
  "5% commissie bij betaling via escrow",
  "Contactkosten terug als de klus niet doorgaat",
] as const;

/** 8×8 space invader, traced from the pricing reference. */
const invader = [
  ".#....#.",
  ".######.",
  ".######.",
  "#.#..#.#",
  "#...#..#",
  ".######.",
  "#......#",
  "#......#",
];

const tiers = [
  { title: "Klussen vanaf €100", price: "€1", dim: "0", color: "#1792e7", highlight: false },
  { title: "Klussen vanaf €500", price: "€2", dim: "5", color: "#fe7d0b", highlight: true },
  { title: "Klussen vanaf €1.000", price: "€5", dim: "0", color: "#bacb11", highlight: false },
] as const;

function Invader({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 8 8" className="size-[18px] shrink-0" aria-hidden shapeRendering="crispEdges">
      {invader.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={color} /> : null,
        ),
      )}
    </svg>
  );
}

function GrayCheck() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0" aria-hidden>
      <circle cx="8" cy="8" r="6.2" fill="none" stroke="#9a9a9a" strokeWidth="1.25" />
      <path
        d="M4.8 8.2 7 10.3 11.3 5.8"
        fill="none"
        stroke="#9a9a9a"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function KlussenPricing() {
  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-[2px] border border-white/[0.08] bg-[#1e1e1e] min-[1220px]:grid-cols-3">
      {tiers.map((tier) => (
        <article
          key={tier.title}
          className="border-t border-white/[0.08] px-5 pb-7 pt-6 first:border-t-0 min-[1220px]:border-t-0 min-[1220px]:border-l min-[1220px]:first:border-l-0"
        >
          <h3 className="flex items-center gap-2 text-[15px] font-medium leading-none tracking-tight text-[#f4f4f4]">
            <Invader color={tier.color} />
            {tier.title}
          </h3>

          <p className="mt-7 font-sans text-[40px] font-semibold leading-none tracking-[-0.03em] text-[#f4f4f4]">
            {tier.price}
            <span className="text-[#9a9a9a]">{tier.dim}</span>
          </p>
          <p className="mt-2.5 text-[13px] leading-none text-[#9a9a9a]">eenmalige contactkosten</p>

          <Link
            href="/klussen"
            className={`mt-7 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[4px] text-[14px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/70 ${
              tier.highlight
                ? "bg-[#006239] text-white hover:bg-[#005530]"
                : "bg-white/[0.08] text-[#f4f4f4] hover:bg-white/[0.12]"
            }`}
          >
            Bekijk klussen
            <ChevronRight className="size-4" strokeWidth={2} aria-hidden />
          </Link>

          <ul className="mt-8 flex flex-col gap-3">
            {checks.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[13.5px] leading-5 text-[#d4d4d4]">
                <GrayCheck />
                {item}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
