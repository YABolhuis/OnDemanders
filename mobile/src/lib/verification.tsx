import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AppState } from 'react-native';

import { authRedirectUrl } from '@/lib/auth';
import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';

/** Kept by the server: email from Supabase Auth, phone from the SMS code check. */
export type VerificationStatus = {
  email: string | null;
  email_verified: boolean;
  phone: string | null;
  phone_verified: boolean;
  terms_accepted: boolean;
  fully_verified: boolean;
};

type VerificationState = {
  status: VerificationStatus | null;
  /** Both the email address and the phone number are verified. */
  verified: boolean;
  refresh: () => Promise<void>;
};

async function fetchStatus() {
  const { data, error } = await supabase.rpc('get_verification_status');
  if (error) {
    console.warn('Loading the verification status failed', error);
    return null;
  }
  return data as VerificationStatus;
}

const VerificationContext = createContext<VerificationState>({
  status: null,
  verified: false,
  refresh: async () => {},
});

export function VerificationProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const userId = session?.user.id;
  const [loaded, setLoaded] = useState<{ userId: string; status: VerificationStatus } | null>(
    null,
  );
  const status = loaded && loaded.userId === userId ? loaded.status : null;

  const refresh = useCallback(async () => {
    if (!userId) return;
    const fetched = await fetchStatus();
    if (fetched) setLoaded({ userId, status: fetched });
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    fetchStatus().then((fetched) => fetched && setLoaded({ userId, status: fetched }));
    const channel = supabase
      .channel(`verification:${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_verifications', filter: `user_id=eq.${userId}` },
        () => refresh(),
      )
      .subscribe();
    // The email address is confirmed in the browser, outside the app.
    const foreground = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      supabase.removeChannel(channel);
      foreground.remove();
    };
  }, [userId, refresh]);

  const value = useMemo(
    () => ({ status, verified: !!status?.fully_verified, refresh }),
    [status, refresh],
  );
  return <VerificationContext.Provider value={value}>{children}</VerificationContext.Provider>;
}

export function useVerification() {
  return useContext(VerificationContext);
}

export async function resendConfirmationEmail(email: string) {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: authRedirectUrl },
  });
  return error;
}

export type SendCodeResult =
  | { ok: true; phone: string; cooldownSeconds: number; testCode?: string }
  | { ok: false; error: string; retryAfter?: number };

/** Asks the phone-verification Edge Function to text a code to `phone` (E.164). */
export async function sendPhoneCode(phone: string): Promise<SendCodeResult> {
  const { data, error } = await supabase.functions.invoke('phone-verification', {
    body: { phone },
  });
  if (error) {
    const body = await (error as { context?: Response }).context?.json?.().catch(() => null);
    return { ok: false, error: body?.error ?? 'network', retryAfter: body?.retry_after };
  }
  return {
    ok: true,
    phone: data.phone,
    cooldownSeconds: data.cooldown_seconds ?? 60,
    testCode: data.test_mode ? data.test_code : undefined,
  };
}

export async function checkPhoneCode(code: string) {
  const { data, error } = await supabase.rpc('verify_phone_code', { p_code: code });
  if (error) return { ok: false, error: 'network' } as const;
  return data as { ok: boolean; error?: string; attempts_left?: number };
}

const errorText: Record<string, string> = {
  invalid_phone: "That doesn't look like a valid phone number.",
  phone_in_use: 'This phone number is already linked to another OnDemanders account.',
  already_verified: 'This phone number is already verified.',
  resend_cooldown: 'Please wait a moment before requesting a new code.',
  too_many_requests: 'Too many codes requested. Please try again later.',
  sms_not_configured: "Text messages can't be sent right now. Please try again later.",
  sms_failed: "We couldn't send the text message. Check the number and try again.",
  invalid_code: "That code isn't right. Please check it and try again.",
  code_expired: 'This code has expired. Request a new one.',
  too_many_attempts: 'Too many wrong attempts. Request a new code.',
  no_code: 'Request a code first.',
  network: "Can't reach the server. Check your internet connection.",
};

export function verificationError(code: string) {
  return errorText[code] ?? 'Something went wrong. Please try again.';
}
