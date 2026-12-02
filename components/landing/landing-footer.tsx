import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { email } from "@/components/legal";

const linkClass =
  "rounded-sm text-[13px] font-medium text-[#6b6b6b] outline-none transition-colors hover:text-[#1a1a1a] focus-visible:ring-2 focus-visible:ring-[#1a1a1a]/30";

const mobileLinkClass =
  "whitespace-nowrap rounded-sm text-[clamp(10px,3.3vw,14px)] text-[#4a4a4a] outline-none transition-colors hover:text-[#1a1a1a] focus-visible:ring-2 focus-visible:ring-[#1a1a1a]/30";

/**
 * Desktop: thin three-zone bar under the landing page. The hairline runs the full width;
 * the zones sit in the shared page gutter so the copyright lines up with the sections above.
 * Mobile: copyright and contact on one row, the legal links spread across a row below,
 * split by a hairline that stays inside the gutter.
 */
export function LandingFooter() {
  return (
    <footer className="bg-white lg:border-t lg:border-[#e6e6e6]">
      <div className="page-container pb-8 pt-6 lg:hidden">
        <div className="flex items-center justify-between gap-4 pb-6">
          <p className="text-[13px] text-[#4a4a4a]">© 2026 ReclaimYourBrain</p>
          <a
            href={`mailto:${email}`}
            className="inline-flex items-center gap-1 rounded-sm text-[15px] font-medium text-[#1a1a1a] outline-none transition-colors hover:text-[#FA5027] focus-visible:ring-2 focus-visible:ring-[#1a1a1a]/30"
          >
            Contact
            <ArrowUpRight className="size-4 text-[#FA5027]" aria-hidden />
          </a>
        </div>
        <nav
          aria-label="Legal"
          className="flex items-center justify-between gap-x-3 border-t border-[#e6e6e6] pt-6"
        >
          <Link href="/privacy" className={mobileLinkClass}>
            Privacy Policy
          </Link>
          <Link href="/terms" className={mobileLinkClass}>
            Terms and Conditions
          </Link>
          <Link href="/cookies" className={mobileLinkClass}>
            Cookie Policy
          </Link>
        </nav>
      </div>

      <div className="page-container hidden h-16 grid-cols-3 divide-x divide-[#e6e6e6] text-[13px] font-medium text-[#6b6b6b] lg:grid">
        <p className="flex items-center">© 2026 ReclaimYourBrain</p>
        <nav aria-label="Legal" className="flex items-center justify-center gap-x-8">
          <Link href="/privacy" className={linkClass}>
            Privacy Policy
          </Link>
          <Link href="/terms" className={linkClass}>
            Terms and Conditions
          </Link>
        </nav>
        <div className="flex items-center justify-end">
          <Link href="/cookies" className={linkClass}>
            Cookie Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
