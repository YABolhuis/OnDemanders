"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

/** The referral code with a copy button, for people who install the app another way (iOS). */
export function InviteCodeCopy({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-white/15 bg-white/5 px-5 py-4">
      <div>
        <p className="text-[12px] font-medium tracking-wide text-white/60 uppercase">
          Your referral code
        </p>
        <p className="mt-1 font-mono text-[28px] font-bold tracking-[0.2em] text-white">
          {code}
        </p>
      </div>
      <button
        type="button"
        onClick={() =>
          navigator.clipboard?.writeText(code).then(() => setCopied(true))
        }
        className="flex items-center gap-2 rounded-md bg-[#02F922] px-4 py-2 text-[14px] font-semibold text-[#131413] transition hover:opacity-90"
      >
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
