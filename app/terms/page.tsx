import type { Metadata } from "next";
import { OndemandersLegalPage } from "@/components/ondemanders-legal-page";

export const metadata: Metadata = {
  title: "Terms of Service · OnDemanders",
  description: "The terms for using the OnDemanders app.",
};

export default function TermsPage() {
  return (
    <OndemandersLegalPage title="Terms of Service" updated="7 December 2026">
      <p>
        OnDemanders connects people who need a task done with people nearby
        who can do it. By creating an account you agree to these terms.
      </p>

      <h2>Your account</h2>
      <p>
        Give your real name, a working email address and your own phone number.
        Before you can respond to tasks, post tasks, unlock contact details or
        earn referral rewards, you verify your email address and your phone
        number. One phone number can be linked to one account.
      </p>

      <h2>Tasks and contact fees</h2>
      <p>
        Agreements about a task are made between the client and the person
        doing it. Responding to a task unlocks the client&apos;s contact details
        for a contact fee, which is shown before you accept.
      </p>

      <h2>Referral programme</h2>
      <ul>
        <li>
          When someone signs up with your referral code and verifies both their
          email address and phone number, you receive one free contact credit.
        </li>
        <li>
          Only new accounts count. Sharing or clicking a link alone earns
          nothing, and you can&apos;t refer yourself.
        </li>
        <li>
          You can earn up to two credits and use up to two credits per calendar
          month (Europe/Amsterdam time).
        </li>
        <li>
          A credit pays the contact fee of one eligible task. It has no cash
          value and can&apos;t be exchanged for money or transferred.
        </li>
        <li>
          We may hold referrals for review, withhold or remove credits, and
          close accounts when we see misuse, such as fake or duplicate
          accounts.
        </li>
      </ul>

      <h2>Fair use</h2>
      <p>
        Fake profiles, misuse of the platform or getting around contact fees
        aren&apos;t allowed. We can suspend accounts that break these rules.
      </p>

      <p className="text-[13px] text-[#888]">
        This is a summary for the app&apos;s launch and will be replaced by the
        full terms after legal review.
      </p>
    </OndemandersLegalPage>
  );
}
