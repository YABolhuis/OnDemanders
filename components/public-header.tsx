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
      <Logo />
      {children}
    </header>
  );
}

const navLinkClass =
  "rounded-sm text-[15px] font-medium text-white/80 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white/50";

const outlineButtonClass =
  "rounded-[2px] border border-[#006239] bg-[#006239] px-4 py-2 text-[14px] font-medium leading-5 text-white outline-none transition-colors hover:bg-[#005530] focus-visible:ring-2 focus-visible:ring-white/70";

/**
 * Dark bar for the homepage, same #171717 as the page, so the white wordmark stays visible.
 * Pricing scrolls to the pricing table on this page. Download, Login, and the consumer link sit
 * in the bar. On a phone those links move into the side menu, the consumer link leaves the bar,
 * and a three-line button sits beside Login. The bar stays pinned while a phone scrolls.
 */
export function HomeHeader({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#171717] text-white [color-scheme:dark] sm:static">
      <div className="page-container flex h-[76px] items-center justify-between sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-4">
        <Logo />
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
