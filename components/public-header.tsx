import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { MobileMenu } from "@/components/mobile-menu";
import { signOut } from "@/lib/auth-actions";
import { ACCOUNT_HOME, LOGIN_PATH, ONBOARDING_PATH } from "@/lib/auth-routes";
import { DOWNLOAD_PATH } from "@/lib/downloads";

/** Shares the page gutter with the landing sections so the logo lines up with the hero. */
export function PublicHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="page-container flex h-[76px] items-center justify-between">
      <Logo onLight />
      {children}
    </header>
  );
}

const navLinkClass =
  "rounded-sm text-[15px] font-medium text-[#2a2a2a] outline-none transition-colors hover:text-black focus-visible:ring-2 focus-visible:ring-[#1a1a1a]/30";

const outlineButtonClass =
  "rounded-[2px] border border-[#006239] bg-[#006239] px-4 py-2 text-[14px] font-medium leading-5 text-white outline-none transition-colors hover:bg-[#005530] focus-visible:ring-2 focus-visible:ring-white/70";

/**
 * White bar for the homepage. Pricing scrolls to the pricing table on this page. Download,
 * Login, and Get Started sit in the bar. On a phone those links move into the side menu, Get
 * Started leaves the bar, and a three-line button sits beside Login. The bar stays pinned while a
 * phone scrolls. Login and Get Started use the same corner radius as the pricing table. Download opens the
 * platform chooser at /download. Signed-in visitors get Log out and Go to dashboard instead.
 */
export function HomeHeader({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#e9e9e9] bg-white text-[#1a1a1a] [color-scheme:light] sm:static">
      <div className="page-container flex h-[76px] items-center justify-between sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-4">
        <Logo onLight />
        <nav aria-label="Primary" className="hidden items-center gap-8 sm:flex">
          <a href="#pricing" className={navLinkClass}>
            Pricing
          </a>
          <Link href={DOWNLOAD_PATH} className={navLinkClass}>
            Download
          </Link>
        </nav>
        <div className="flex items-center justify-end gap-2 sm:gap-3">
          {signedIn ? (
            <form action={signOut}>
              <input type="hidden" name="redirectTo" value="/" />
              <button type="submit" className={outlineButtonClass}>
                Log out
              </button>
            </form>
          ) : (
            <Link href={LOGIN_PATH} className={outlineButtonClass}>
              Login
            </Link>
          )}
          <Link
            href={signedIn ? ACCOUNT_HOME : ONBOARDING_PATH}
            className="hidden items-center gap-1 whitespace-nowrap rounded-[2px] bg-[#006239] px-4 py-2 text-[14px] font-medium leading-5 text-white outline-none transition-colors hover:bg-[#005530] focus-visible:ring-2 focus-visible:ring-white/70 sm:inline-flex"
          >
            {signedIn ? "Go to dashboard" : "Voor consumenten"}
            <ChevronRight className="size-4" aria-hidden />
          </Link>
          <MobileMenu signedIn={signedIn} />
        </div>
      </div>
    </header>
  );
}
