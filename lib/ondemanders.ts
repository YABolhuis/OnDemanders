/**
 * The OnDemanders mobile app as seen from the website: invite links, store links and the files
 * that let www.ondemanders.com/invite/* open the app (Android App Links, iOS Universal Links).
 * Keep in sync with mobile/src/lib/referral-code.ts and mobile/app.json.
 */

export const ANDROID_PACKAGE = "com.ondemanders.app";
export const IOS_BUNDLE_ID = "com.ondemanders.app";
export const APP_SCHEME = "ondemanders";

/**
 * SHA-256 fingerprints of the certificates that sign the Android app. The default is the React
 * Native template's debug key that signs the current test builds; production lists the Play App
 * Signing certificate (and the upload key) instead. See docs/referral-system.md.
 */
export function androidCertFingerprints() {
  return (
    process.env.ANDROID_CERT_SHA256 ??
    "FA:C6:17:45:DC:09:03:78:6F:B9:ED:E6:2A:96:2B:39:9F:73:48:F0:BB:6F:89:9B:83:32:66:75:91:03:3B:9C"
  )
    .split(",")
    .map((fingerprint) => fingerprint.trim())
    .filter(Boolean);
}

/** Apple Developer Team ID; Universal Links stay inactive until it is set. */
export function appleTeamId() {
  return process.env.APPLE_TEAM_ID ?? "TEAMID_PLACEHOLDER";
}

/** The App Store page, once the app is published there. */
export const APP_STORE_URL =
  process.env.NEXT_PUBLIC_APP_STORE_URL ?? "https://apps.apple.com/app/ondemanders";

const CODE = /^[A-Z]{3}[0-9]{3}$/;

export function normalizeReferralCode(input: string | null | undefined) {
  const code = (input ?? "").replace(/[^a-z0-9]/gi, "").toUpperCase();
  return CODE.test(code) ? code : null;
}

/** The Play Store page with the code as install referrer, which the app reads on first launch. */
export function playStoreUrl(code?: string | null) {
  const base = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;
  return code
    ? `${base}&referrer=${encodeURIComponent(`referral_code=${code}`)}`
    : base;
}

export function appInviteUrl(code: string) {
  return `${APP_SCHEME}://invite/${code}`;
}
