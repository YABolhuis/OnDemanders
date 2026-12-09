import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CountryCodePicker } from '@/components/CountryCodePicker';
import { ScreenHeader } from '@/components/ScreenHeader';
import { countryFlag } from '@/lib/countries';
import { useKeyboardHeight } from '@/lib/keyboard';
import { formatPhone, phoneCountry, splitPhone, toE164 } from '@/lib/phone';
import { profileDraft } from '@/lib/profile';
import { useSession } from '@/lib/session';
import {
  checkPhoneCode,
  resendConfirmationEmail,
  sendPhoneCode,
  useVerification,
  verificationError,
} from '@/lib/verification';
import { colors, fonts } from '@/theme';

type Sent = { phone: string; testCode?: string };

export default function VerifyScreen() {
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const { session } = useSession();
  const { status, verified, refresh } = useVerification();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Verify your account" subtitle={session?.user.email} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 24 + (keyboard || insets.bottom) }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.intro}>
          Please verify your email address and phone number to start using all OnDemanders
          features.
        </Text>
        {!status ? (
          <ActivityIndicator style={styles.loading} color={colors.primary} />
        ) : (
          <>
            {verified && (
              <View style={styles.done}>
                <Ionicons name="shield-checkmark" size={28} color={colors.primary} />
                <View style={styles.doneText}>
                  <Text style={styles.doneTitle}>Your account is verified</Text>
                  <Text style={styles.hint}>
                    You can now respond to tasks, post tasks and earn free contact credits.
                  </Text>
                </View>
              </View>
            )}
            <EmailCard email={status.email} verified={status.email_verified} />
            <PhoneCard
              phone={status.phone}
              verified={status.phone_verified}
              initialPhone={profileDraft(session?.user).phone}
              onVerified={refresh}
            />
            {verified && (
              <Pressable
                accessibilityRole="button"
                onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
                style={({ pressed }) => [styles.primary, styles.continue, pressed && styles.pressed]}
              >
                <Text style={styles.primaryText}>Continue</Text>
              </Pressable>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function StatusPill({ verified }: { verified: boolean }) {
  return (
    <View style={[styles.pill, verified ? styles.pillDone : styles.pillOpen]}>
      <Ionicons
        name={verified ? 'checkmark-circle' : 'alert-circle'}
        size={14}
        color={verified ? colors.primary : colors.price}
      />
      <Text style={[styles.pillText, { color: verified ? colors.primary : colors.price }]}>
        {verified ? 'Verified' : 'Not verified'}
      </Text>
    </View>
  );
}

function EmailCard({ email, verified }: { email: string | null; verified: boolean }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function resend() {
    if (!email) return;
    setState('sending');
    setError(null);
    const failed = await resendConfirmationEmail(email);
    setState(failed ? 'idle' : 'sent');
    if (failed) {
      setError(
        failed.status === 429
          ? 'Please wait a moment before trying again.'
          : 'Sending failed. Please try again.',
      );
    }
  }

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Ionicons name="mail" size={20} color={colors.ink} />
        <Text style={styles.cardTitle}>Email address</Text>
        <StatusPill verified={verified} />
      </View>
      <Text style={styles.value}>{email}</Text>
      {!verified && (
        <>
          <Text style={styles.hint}>
            Open the confirmation link we emailed you. Nothing arrived? Check your spam folder or
            send it again.
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={state === 'sending'}
            onPress={resend}
            style={({ pressed }) => [styles.outline, pressed && styles.pressed]}
          >
            {state === 'sending' ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <Text style={styles.outlineText}>Resend email</Text>
            )}
          </Pressable>
          {state === 'sent' && <Text style={styles.success}>Email sent to {email}.</Text>}
          {error && <Text style={styles.error}>{error}</Text>}
        </>
      )}
    </View>
  );
}

function PhoneCard({
  phone,
  verified,
  initialPhone,
  onVerified,
}: {
  phone: string | null;
  verified: boolean;
  initialPhone: string | null;
  onVerified: () => void;
}) {
  const initial = splitPhone(initialPhone);
  const [country, setCountry] = useState(initial.country);
  const [number, setNumber] = useState(initial.national);
  const [picking, setPicking] = useState(false);
  const [sent, setSent] = useState<Sent | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState<'send' | 'check' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [waitUntil, setWaitUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const codeRef = useRef<TextInputInstance>(null);
  const e164 = toE164(country, number);
  const wait = Math.max(0, Math.ceil((waitUntil - now) / 1000));

  useEffect(() => {
    if (!waitUntil) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [waitUntil]);

  async function send() {
    if (!e164) {
      setError(verificationError('invalid_phone'));
      return;
    }
    setBusy('send');
    setError(null);
    const result = await sendPhoneCode(e164);
    setBusy(null);
    if (!result.ok) {
      setError(verificationError(result.error));
      if (result.retryAfter) setWaitUntil(Date.now() + result.retryAfter * 1000);
      return;
    }
    setSent({ phone: result.phone, testCode: result.testCode });
    setCode('');
    setWaitUntil(Date.now() + result.cooldownSeconds * 1000);
    setNow(Date.now());
    requestAnimationFrame(() => codeRef.current?.focus());
  }

  async function check() {
    setBusy('check');
    setError(null);
    const result = await checkPhoneCode(code.trim());
    setBusy(null);
    if (!result.ok) {
      const left = result.error === 'invalid_code' && result.attempts_left;
      setError(
        verificationError(result.error ?? 'invalid_code') +
          (left ? ` ${left} ${left === 1 ? 'attempt' : 'attempts'} left.` : ''),
      );
      return;
    }
    Keyboard.dismiss();
    setSent(null);
    onVerified();
  }

  const selected = phoneCountry(country);

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Ionicons name="phone-portrait" size={20} color={colors.ink} />
        <Text style={styles.cardTitle}>Phone number</Text>
        <StatusPill verified={verified} />
      </View>
      {verified && phone ? (
        <Text style={styles.value}>{formatPhone(phone)}</Text>
      ) : !sent ? (
        <>
          <Text style={styles.hint}>We&apos;ll text you a 6-digit code to confirm your number.</Text>
          <View style={styles.phoneRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Country code ${selected.name} ${selected.dialCode}`}
              onPress={() => setPicking(true)}
              style={({ pressed }) => [styles.country, pressed && styles.pressed]}
            >
              <Text style={styles.flag}>{countryFlag(selected.code)}</Text>
              <Text style={styles.dial}>{selected.dialCode}</Text>
              <Ionicons name="chevron-down" size={14} color={colors.muted} />
            </Pressable>
            <TextInput
              value={number}
              onChangeText={setNumber}
              placeholder="Phone number"
              placeholderTextColor={colors.muted}
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              returnKeyType="send"
              onSubmitEditing={send}
              style={[styles.input, styles.phoneInput]}
              accessibilityLabel="Phone number"
            />
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={busy !== null || wait > 0}
            onPress={send}
            style={({ pressed }) => [
              styles.primary,
              (pressed || wait > 0) && styles.pressed,
            ]}
          >
            {busy === 'send' ? (
              <ActivityIndicator color={colors.primaryText} />
            ) : (
              <Text style={styles.primaryText}>
                {wait > 0 ? `Send code (${wait}s)` : 'Send code'}
              </Text>
            )}
          </Pressable>
        </>
      ) : (
        <>
          <Text style={styles.hint}>
            Enter the 6-digit code we sent to{' '}
            <Text style={styles.bold}>{formatPhone(sent.phone)}</Text>.
          </Text>
          {sent.testCode && (
            <View style={styles.testMode}>
              <Ionicons name="flask" size={16} color={colors.chipText} />
              <Text style={styles.testModeText}>
                Test mode, no SMS was sent. Your code is{' '}
                <Text style={styles.bold}>{sent.testCode}</Text>.
              </Text>
            </View>
          )}
          <TextInput
            ref={codeRef}
            value={code}
            onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, 6))}
            placeholder="123456"
            placeholderTextColor={colors.muted}
            keyboardType="number-pad"
            autoComplete="sms-otp"
            textContentType="oneTimeCode"
            maxLength={6}
            returnKeyType="done"
            onSubmitEditing={() => code.length === 6 && check()}
            style={[styles.input, styles.codeInput]}
            accessibilityLabel="Verification code"
          />
          <Pressable
            accessibilityRole="button"
            disabled={busy !== null || code.length !== 6}
            onPress={check}
            style={({ pressed }) => [
              styles.primary,
              (pressed || code.length !== 6) && styles.pressed,
            ]}
          >
            {busy === 'check' ? (
              <ActivityIndicator color={colors.primaryText} />
            ) : (
              <Text style={styles.primaryText}>Verify</Text>
            )}
          </Pressable>
          <View style={styles.links}>
            <Pressable
              accessibilityRole="button"
              disabled={wait > 0 || busy !== null}
              onPress={send}
              hitSlop={8}
            >
              <Text style={[styles.link, wait > 0 && styles.linkDisabled]}>
                {wait > 0 ? `Resend code in ${wait}s` : 'Resend code'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setSent(null);
                setError(null);
              }}
              hitSlop={8}
            >
              <Text style={styles.link}>Change number</Text>
            </Pressable>
          </View>
        </>
      )}
      {error && <Text style={styles.error}>{error}</Text>}
      <CountryCodePicker
        visible={picking}
        selected={selected.code}
        onSelect={setCountry}
        onClose={() => setPicking(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.screen,
  },
  content: {
    paddingTop: 8,
  },
  intro: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkSoft,
  },
  loading: {
    marginTop: 32,
  },
  done: {
    marginHorizontal: 14,
    marginBottom: 8,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 8,
    backgroundColor: colors.primarySoft,
  },
  doneText: {
    flex: 1,
  },
  doneTitle: {
    fontFamily: fonts.title,
    fontSize: 15,
    color: colors.primary,
  },
  card: {
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 18,
    gap: 10,
    backgroundColor: colors.surface,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardTitle: {
    flex: 1,
    fontFamily: fonts.title,
    fontSize: 15,
    color: colors.ink,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  pillDone: {
    backgroundColor: colors.primarySoft,
  },
  pillOpen: {
    backgroundColor: '#FDEBE1',
  },
  pillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  value: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.ink,
  },
  hint: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkSoft,
  },
  bold: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
  },
  phoneRow: {
    flexDirection: 'row',
    gap: 8,
  },
  country: {
    height: 44,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 6,
    backgroundColor: colors.input,
  },
  flag: {
    fontSize: 18,
  },
  dial: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.ink,
  },
  input: {
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: colors.input,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.ink,
  },
  phoneInput: {
    flex: 1,
  },
  codeInput: {
    height: 52,
    fontFamily: fonts.bodyBold,
    fontSize: 24,
    letterSpacing: 8,
    textAlign: 'center',
  },
  testMode: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 6,
    backgroundColor: colors.chip,
  },
  testModeText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.chipText,
  },
  primary: {
    height: 44,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  primaryText: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.primaryText,
  },
  continue: {
    marginHorizontal: 14,
    marginTop: 8,
  },
  outline: {
    height: 44,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.primary,
  },
  links: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  link: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.primary,
  },
  linkDisabled: {
    color: colors.muted,
  },
  pressed: {
    opacity: 0.6,
  },
  success: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.primary,
  },
  error: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: '#D32F2F',
  },
});
