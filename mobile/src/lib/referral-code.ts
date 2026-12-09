/**
 * Referral codes and invite links, without React Native dependencies so they can be unit tested
 * (src/lib/referral-code.test.ts).
 */

import { WEB_ORIGIN } from './web';

export const INVITE_HOSTS = ['www.ondemanders.com', 'ondemanders.com'];
export const APP_SCHEME = 'ondemanders';
export const ANDROID_PACKAGE = 'com.ondemanders.app';

const CODE = /^[A-Z]{3}[0-9]{3}$/;

/** Upper case without spaces or dashes; `null` unless it has the form of a code (ABC123). */
export function normalizeReferralCode(input: string | null | undefined) {
  const code = (input ?? '').replace(/[^a-z0-9]/gi, '').toUpperCase();
  return CODE.test(code) ? code : null;
}

/** What someone types in the referral code field: letters and digits, upper case, at most 6. */
export function cleanReferralInput(input: string) {
  return input
    .replace(/[^a-z0-9]/gi, '')
    .toUpperCase()
    .slice(0, 6);
}

export function inviteLink(code: string) {
  return `${WEB_ORIGIN}/invite/${code}`;
}

export function inviteMessage(code: string) {
  return `Hey! Join me on OnDemanders. Find local tasks, earn money, or get things done by hiring someone nearby.\n\nSign up here: ${inviteLink(code)}`;
}

/** The Play Store page with the code as install referrer, which the app reads on first launch. */
export function playStoreUrl(code?: string | null) {
  const base = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;
  return code ? `${base}&referrer=${encodeURIComponent(`referral_code=${code}`)}` : base;
}

/**
 * The code in an invite link: https://www.ondemanders.com/invite/ABC123 (App Link / Universal
 * Link) or ondemanders://invite/ABC123. `null` for any other URL.
 */
export function codeFromInviteUrl(url: string | null | undefined) {
  if (!url) return null;
  const match = /^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)(\/[^?#]*)?/i.exec(url.trim());
  if (!match) return null;
  const [, scheme, host, path = ''] = match;
  let segments: string[];
  if (scheme.toLowerCase() === APP_SCHEME) {
    segments = [host, ...path.split('/')];
  } else if (/^https?$/i.test(scheme) && INVITE_HOSTS.includes(host.toLowerCase())) {
    segments = path.split('/');
  } else {
    return null;
  }
  segments = segments.filter(Boolean);
  if (segments.length !== 2 || segments[0].toLowerCase() !== 'invite') return null;
  return normalizeReferralCode(decodeURIComponent(segments[1]));
}

/**
 * The code in the Play Install Referrer, e.g. `referral_code=ABC123&utm_source=invite`. Google
 * Play passes on what followed `&referrer=` in the store link, sometimes still URL-encoded.
 */
export function codeFromInstallReferrer(referrer: string | null | undefined) {
  if (!referrer) return null;
  let text = referrer.trim();
  for (let i = 0; i < 2 && /%[0-9a-f]{2}/i.test(text); i++) {
    try {
      text = decodeURIComponent(text);
    } catch {
      break;
    }
  }
  const params = new URLSearchParams(text.replace(/^\?/, ''));
  return normalizeReferralCode(params.get('referral_code') ?? params.get('code'));
}
