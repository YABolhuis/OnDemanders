import type { Metadata } from "next";
import Link from "next/link";
import { InviteCodeCopy } from "@/components/invite-code-copy";
import {
  APP_STORE_URL,
  appInviteUrl,
  normalizeReferralCode,
  playStoreUrl,
} from "@/lib/ondemanders";

export const metadata: Metadata = {
  title: "Join me on OnDemanders",
  description:
    "Find local tasks, earn money, or get things done by hiring someone nearby.",
  openGraph: {
    title: "Join me on OnDemanders",
    description:
      "Find local tasks, earn money, or get things done by hiring someone nearby.",
    siteName: "OnDemanders",
  },
};

const STEPS = [
  "Download the OnDemanders app.",
  "Sign up. Your friend's referral code is filled in for you on Android; on iPhone, paste the code above.",
  "Verify your email address and phone number, and you're ready to go.",
];

/**
 * Where an invite link lands when the app isn't installed (with the app installed, App Links and
 * Universal Links open the app instead). The Play Store link carries the code as install referrer.
 */
export default async function InvitePage(props: PageProps<"/invite/[code]">) {
  const { code: raw } = await props.params;
  const code = normalizeReferralCode(raw);

  return (
    <main className="flex min-h-screen flex-col bg-[#131413] text-white">
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col px-6 py-10">
        <p className="font-semibold tracking-tight text-[22px]">
          On<span className="text-[#02F922]">Demanders</span>
        </p>

        <h1 className="mt-12 text-[34px] leading-[1.15] font-bold">
          {code ? "You're invited to OnDemanders!" : "Join OnDemanders"}
        </h1>
        <p className="mt-4 text-[16px] leading-7 text-white/75">
          Find local tasks, earn money, or get things done by hiring someone
          nearby.
        </p>
        {!code && (
          <p className="mt-4 rounded-md bg-[#F07B3F]/15 px-4 py-3 text-[14px] text-[#F7A57A]">
            This invite link isn&apos;t valid. You can still download the app
            and sign up.
          </p>
        )}

        {code && (
          <div className="mt-8">
            <InviteCodeCopy code={code} />
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3">
          <a
            href={playStoreUrl(code)}
            className="flex h-14 items-center justify-center gap-3 rounded-md bg-[#026438] text-[16px] font-semibold transition hover:bg-[#03794A]"
          >
            <PlayIcon />
            Get it on Google Play
          </a>
          <a
            href={APP_STORE_URL}
            className="flex h-14 items-center justify-center gap-3 rounded-md border border-white/30 text-[16px] font-semibold transition hover:bg-white/5"
          >
            <AppleIcon />
            Download on the App Store
          </a>
          {code && (
            <a
              href={appInviteUrl(code)}
              className="mt-1 text-center text-[14px] text-white/60 underline underline-offset-4 hover:text-white"
            >
              Already have the app? Open the invite in the app
            </a>
          )}
        </div>

        <ol className="mt-10 flex flex-col gap-4">
          {STEPS.map((step, index) => (
            <li key={step} className="flex gap-4">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#02F922] text-[14px] font-bold text-[#131413]">
                {index + 1}
              </span>
              <span className="pt-0.5 text-[15px] leading-6 text-white/80">
                {step}
              </span>
            </li>
          ))}
        </ol>

        <p className="mt-auto pt-12 text-[12px] leading-5 text-white/45">
          Your friend receives a free contact credit once you have signed up
          and verified your account. Credits can&apos;t be exchanged for money.
          See the{" "}
          <Link href="/terms" className="underline">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy-policy" className="underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </main>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path
        fill="currentColor"
        d="M4.2 2.6a1.3 1.3 0 0 0-.5 1v16.8c0 .4.2.8.5 1l9.6-9.4-9.6-9.4Zm11 8.1 2.7-2.6-11-6.3 8.3 8.9Zm0 2.6-8.3 8.9 11-6.3-2.7-2.6Zm4.5-3.6-2.5-1.4-2.9 2.7 2.9 2.7 2.5-1.4c.8-.5.8-2.1 0-2.6Z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.8-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.6 3.1 2.6 1.3-.1 1.7-.8 3.3-.8 1.5 0 1.9.8 3.3.8 1.4 0 2.2-1.2 3-2.5.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.5-1-2.5-4.3ZM14 5.2c.7-.8 1.1-2 1-3.2-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3.1 1.1.1 2.2-.6 2.9-1.4Z"
      />
    </svg>
  );
}
