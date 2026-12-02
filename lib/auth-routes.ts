export const ACCOUNT_HOME = "/account";
export const LOGIN_PATH = "/login";
export const SIGNUP_PATH = "/signup";

/** Intro pages behind Get Started. Continue on the last one opens sign-up, which then ends on the plans. */
export const ONBOARDING_PATH = "/get-started";

/** Public pricing table. Linked from Pricing on the landing page, and from Plans in the dashboard. */
export const PLANS_PATH = "/plans";

/** `/subscribe/<plan>` sends a signed-in visitor on to that plan's Stripe Payment Link. */
export const SUBSCRIBE_PATH = "/subscribe";

/** Where Supabase returns from an email confirmation link and from Google sign-in. */
export const AUTH_CALLBACK_PATH = "/auth/callback";

/** Makes Google show its account chooser even when only one Google account is signed in. */
export const googleAccountChooser = { prompt: "select_account" };

/** Why the callback route sent someone back to the login page, as a `?notice=` value. */
export const authNotices = ["link_invalid", "sign_in_failed"] as const;

export type AuthNotice = (typeof authNotices)[number];

export function parseNotice(value: string | string[] | undefined): AuthNotice | undefined {
  return authNotices.find((notice) => notice === value);
}

/** Pages a signed-in visitor has no reason to see; they get sent to their account instead. */
export const guestOnlyPaths = [LOGIN_PATH, SIGNUP_PATH];

const protectedPrefixes = [ACCOUNT_HOME, SUBSCRIBE_PATH];

export function isProtectedPath(pathname: string) {
  return protectedPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Only same-site protected paths, and the plans page that sign-up from Get Started ends on, are
 * accepted as a post-login destination.
 */
export function safeNextPath(next: string | null | undefined) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return ACCOUNT_HOME;
  const pathname = next.split(/[?#]/)[0];
  return isProtectedPath(pathname) || pathname === PLANS_PATH ? next : ACCOUNT_HOME;
}
