import Link from "next/link";
import type { ReactNode } from "react";

/** Layout of the OnDemanders legal pages the app links to from sign-up. */
export function OndemandersLegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-white text-[#1a1a1a]">
      <header className="bg-[#131413] px-6 py-5">
        <p className="mx-auto max-w-2xl text-[20px] font-semibold text-white">
          On<span className="text-[#02F922]">Demanders</span>
        </p>
      </header>
      <article className="mx-auto max-w-2xl px-6 py-10 text-[15px] leading-7 text-[#444] [&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:text-[17px] [&_h2]:font-semibold [&_h2]:text-[#1a1a1a] [&_li]:ml-5 [&_li]:list-disc [&_p]:mt-3">
        <h1 className="text-[28px] font-bold text-[#1a1a1a]">{title}</h1>
        <p className="text-[13px] text-[#888]">Last updated: {updated}</p>
        {children}
        <p className="mt-10 text-[13px]">
          <Link href="/terms" className="underline">
            Terms of Service
          </Link>{" "}
          ·{" "}
          <Link href="/privacy-policy" className="underline">
            Privacy Policy
          </Link>
        </p>
      </article>
    </main>
  );
}
