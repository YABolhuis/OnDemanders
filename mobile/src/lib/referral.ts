import * as Application from 'expo-application';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { Platform, Share } from 'react-native';

import {
  cleanReferralInput,
  codeFromInstallReferrer,
  inviteMessage,
  normalizeReferralCode,
} from '@/lib/referral-code';
import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';

const PENDING_KEY = 'ondemanders.pendingReferralCode';
const REFERRER_CHECKED_KEY = 'ondemanders.installReferrerChecked';

/*
 * The code from an invite link or the Play install referrer is kept on the device until it has been
 * attached to a new account, so it survives restarts, the Google sign-in round trip and
 * verification.
 */
const listeners = new Set<() => void>();

function readPending() {
  return normalizeReferralCode(localStorage.getItem(PENDING_KEY));
}

export function pendingReferralCode() {
  return readPending();
}

export function rememberReferralCode(code: string) {
  const normalized = normalizeReferralCode(code);
  if (!normalized) return;
  localStorage.setItem(PENDING_KEY, normalized);
  listeners.forEach((listener) => listener());
}

export function forgetReferralCode() {
  localStorage.removeItem(PENDING_KEY);
  listeners.forEach((listener) => listener());
}

export function usePendingReferralCode() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    readPending,
  );
}

/**
 * The optional referral code field: filled in from an invite link or the install referrer, and
 * stored as the pending code while edited, so a typed code also survives the Google sign-in.
 */
export function useReferralCodeField() {
  const pending = usePendingReferralCode();
  const [value, setValue] = useState(pending ?? '');
  const [shownPending, setShownPending] = useState(pending);
  if (pending !== shownPending) {
    setShownPending(pending);
    if (pending) setValue(pending);
  }
  const change = useCallback((text: string) => {
    const cleaned = cleanReferralInput(text);
    setValue(cleaned);
    if (normalizeReferralCode(cleaned)) rememberReferralCode(cleaned);
    else if (!cleaned) forgetReferralCode();
  }, []);
  return [value, change] as const;
}

/**
 * Android only, once per install: Google Play hands over what followed `&referrer=` in the store
 * link the person installed from. An invite link opened later wins over it.
 */
export async function captureInstallReferrer() {
  if (Platform.OS !== 'android' || localStorage.getItem(REFERRER_CHECKED_KEY)) return;
  localStorage.setItem(REFERRER_CHECKED_KEY, new Date().toISOString());
  try {
    const code = codeFromInstallReferrer(await Application.getInstallReferrerAsync());
    if (code && !readPending()) rememberReferralCode(code);
  } catch (error) {
    console.warn('Reading the install referrer failed', error);
  }
}

/** Only used by the server as an extra fraud signal (several invites from one device). */
export async function deviceId() {
  try {
    if (Platform.OS === 'android') return Application.getAndroidId();
    if (Platform.OS === 'ios') return await Application.getIosIdForVendorAsync();
  } catch {}
  return null;
}

/** Whether a code exists, for the sign-up form; `null` when the server can't be reached. */
export async function checkReferralCode(code: string) {
  const { data, error } = await supabase.rpc('check_referral_code', { p_code: code });
  return error ? null : (data as boolean);
}

export type AttachResult =
  | 'attached'
  | 'already_attached'
  | 'invalid_code'
  | 'self_referral'
  | 'existing_account'
  | 'no_code';

/** Links the signed-in account to an inviter; the server decides whether it still may. */
export async function attachReferralCode(code: string): Promise<AttachResult | null> {
  const { data, error } = await supabase.rpc('attach_referral_code', {
    p_code: code,
    p_device_id: await deviceId(),
  });
  if (error) {
    console.warn('Attaching the referral code failed', error);
    return null;
  }
  return data as AttachResult;
}

export function attachResultMessage(result: AttachResult) {
  switch (result) {
    case 'attached':
      return 'Invite accepted! Verify your email address and phone number to complete it.';
    case 'already_attached':
      return 'Your account is already linked to an invite.';
    case 'invalid_code':
      return "That referral code doesn't exist. Check it and try again.";
    case 'self_referral':
      return "That's your own referral code. Share it with friends instead!";
    case 'existing_account':
    case 'no_code':
      return 'Invites are for new accounts. You already have an OnDemanders account, so no referral reward applies. Welcome back!';
  }
}

export function shareInvite(code: string) {
  return Share.share({ message: inviteMessage(code) }).catch((error) =>
    console.warn('Sharing failed', error),
  );
}

export type ReferralDashboard = {
  referral_code: string;
  successful_referrals: number;
  pending_referrals: number;
  available_credits: number;
  earned_this_month: number;
  used_this_month: number;
  monthly_earn_limit: number;
  monthly_use_limit: number;
  max_contact_fee_cents: number;
  credit_expiry_days: number | null;
  fully_verified: boolean;
};

/** Refreshes when the screen gains focus and whenever a referral or reward changes. */
export function useReferralDashboard() {
  const { session } = useSession();
  const userId = session?.user.id;
  const [dashboard, setDashboard] = useState<ReferralDashboard | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    const { data, error } = await supabase.rpc('get_referral_dashboard');
    if (error) {
      console.warn('Loading the referral dashboard failed', error);
      setFailed(true);
      return;
    }
    setFailed(false);
    setDashboard(data as ReferralDashboard);
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel(`referrals:${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'referral_rewards', filter: `user_id=eq.${userId}` },
        () => load(),
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'referrals', filter: `referrer_user_id=eq.${userId}` },
        () => load(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, load]);

  return { dashboard, failed, reload: load };
}
