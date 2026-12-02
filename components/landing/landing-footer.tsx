import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { email } from "@/components/legal";

const linkClass =
  "rounded-sm text-[13px] font-medium text-[#c8c8c8] outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white/50";

const mobileLinkClass =
  "whitespace-nowrap rounded-sm text-[clamp(10px,3.3vw,14px)] text-[#c8c8c8] outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white/50";

/**
 * Desktop: thin three-zone bar under the landing page. The hairline runs the full width;
 * the zones sit in the shared page gutter so the copyright lines up with the sections above.
 * Mobile: copyright and contact on one row, the legal links spread across a row below,
 * split by a hairline that stays inside the gutter.
 */
export function LandingFooter() {
  return (
    <footer className="bg-[#171717] lg:border-t lg:border-white/[0.08]">
      <div className="page-container pb-8 pt-6 lg:hidden">
        <div className="flex items-center justify-between gap-4 pb-6">
          <p className="text-[13px] text-[#c8c8c8]">© 2026 ReclaimYourBrain</p>
          <a
            href={`mailto:${email}`}
            className="inline-flex items-center gap-1 rounded-sm text-[15px] font-medium text-[#f4f4f4] outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white/50"
          >
            Contact
            <ArrowUpRight className="size-4 text-[#FA5027]" aria-hidden />
          </a>
        </div>
        <nav
          aria-label="Legal"
          className="flex items-center justify-between gap-x-3 border-t border-white/[0.08] pt-6"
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

      <div className="page-container hidden h-16 grid-cols-3 divide-x divide-white/[0.08] text-[13px] font-medium text-[#c8c8c8] lg:grid">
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
