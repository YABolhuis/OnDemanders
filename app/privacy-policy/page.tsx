import type { Metadata } from "next";
import { OndemandersLegalPage } from "@/components/ondemanders-legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy · OnDemanders",
  description: "How OnDemanders handles your personal data.",
};

export default function PrivacyPolicyPage() {
  return (
    <OndemandersLegalPage title="Privacy Policy" updated="7 December 2026">
      <p>
        This policy explains which personal data the OnDemanders app uses and
        why.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          Account details: your name, email address, phone number and, when
          you sign in with Google, the name and email address Google shares.
        </li>
        <li>
          Verification: whether and when your email address and phone number
          were verified. Verification codes are stored only as a one-way hash
          and expire after a few minutes.
        </li>
        <li>
          Referrals: your referral code, who invited you and the credits you
          earn and use. Referral codes contain no personal data.
        </li>
        <li>
          Fraud prevention: an app-specific device identifier and a hashed IP
          address when you request a verification code. They are used only to
          limit abuse and spot duplicate accounts.
        </li>
        <li>Your home location and search radius, if you set them.</li>
      </ul>

      <h2>How we use it</h2>
      <p>
        To run your account, verify that it belongs to a real person, show you
        tasks nearby, connect you with clients and run the referral programme.
        Verification text messages are sent through our SMS provider.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask to see, correct or delete your data. Deleting your account
        removes your personal data, except records we must keep to prevent
        repeated referral rewards for the same phone number (kept as a hash).
      </p>

      <p className="text-[13px] text-[#888]">
        This is a summary for the app&apos;s launch and will be replaced by the
        full privacy policy after legal review.
      </p>
    </OndemandersLegalPage>
  );
}
