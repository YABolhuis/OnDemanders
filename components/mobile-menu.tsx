"use client";

import { ArrowUpRight, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { signOut } from "@/lib/auth-actions";
import { ACCOUNT_HOME, LOGIN_PATH, ONBOARDING_PATH } from "@/lib/auth-routes";
import { DOWNLOAD_PATH } from "@/lib/downloads";

const links = [{ label: "Pricing", href: "#pricing" }] as const;

const menuLinkClass =
  "block py-4 text-[16px] font-medium text-[#1a1a1a] outline-none focus-visible:ring-2 focus-visible:ring-[#1a1a1a]/30";

const secondaryLinkClass =
  "inline-flex items-center gap-1 text-[15px] font-medium text-[#1a1a1a] underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-[#1a1a1a]/30";

/** Three-line button beside Login (or Log out). Opens a full-height menu from the right. */
export function MobileMenu({ signedIn = false }: { signedIn?: boolean }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pendingHash = useRef<string | null>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) {
      const hash = pendingHash.current;
      if (!hash) return;
      pendingHash.current = null;
      // The open menu locks body scroll. Scroll only after that lock is released.
      document.getElementById(hash.slice(1))?.scrollIntoView();
      if (window.location.hash !== hash) {
        window.history.pushState(null, "", hash);
      }
      return;
    }
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="inline-flex size-10 items-center justify-center rounded-[2px] text-[#1a1a1a] outline-none focus-visible:ring-2 focus-visible:ring-[#1a1a1a]/30 sm:hidden"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label="Open menu"
        onClick={() => setOpen(true)}
      >
        <MenuMark />
      </button>

      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        inert={open ? undefined : true}
        className={`fixed inset-0 z-50 flex flex-col bg-white px-6 pb-10 pt-5 text-[#1a1a1a] transition-transform duration-300 ease-out motion-reduce:transition-none sm:hidden ${
          open ? "translate-x-0" : "pointer-events-none translate-x-full"
        }`}
      >
        <h2 id={titleId} className="sr-only">
          Menu
        </h2>
        <div className="flex justify-end">
          <button
            ref={closeRef}
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-[2px] text-[#1a1a1a] outline-none focus-visible:ring-2 focus-visible:ring-[#1a1a1a]/30"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            <X className="size-6" strokeWidth={1.5} />
          </button>
        </div>

        <nav aria-label="Mobile" className="mt-6">
          <ul>
            {links.map((item) => (
              <li key={item.label} className="border-b border-[#ececec]">
                {item.href.startsWith("#") ? (
                  <a
                    href={item.href}
                    className={menuLinkClass}
                    onClick={(event) => {
                      event.preventDefault();
                      pendingHash.current = item.href;
                      setOpen(false);
                    }}
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link href={item.href} className={menuLinkClass} onClick={() => setOpen(false)}>
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
            <li className="border-b border-[#ececec]">
              <Link href={DOWNLOAD_PATH} className={menuLinkClass} onClick={() => setOpen(false)}>
                Download
              </Link>
            </li>
          </ul>
        </nav>

        <div className="mt-8 flex flex-col items-center gap-4">
          <Link
            href={signedIn ? ACCOUNT_HOME : ONBOARDING_PATH}
            className="flex h-11 w-full items-center justify-center rounded-md bg-[#111111] text-[15px] font-medium text-white outline-none transition-colors hover:bg-black focus-visible:ring-2 focus-visible:ring-[#1a1a1a]/40"
            onClick={() => setOpen(false)}
          >
            {signedIn ? "Go to dashboard" : "Get Started"}
          </Link>
          {signedIn ? (
            <form action={signOut}>
              <input type="hidden" name="redirectTo" value="/" />
              <button type="submit" className={secondaryLinkClass}>
                Log out
              </button>
            </form>
          ) : (
            <Link href={LOGIN_PATH} className={secondaryLinkClass} onClick={() => setOpen(false)}>
              Login
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </>
  );
}

function MenuMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden>
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}
