import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AuthScreen, AuthTitle, PrimaryButton } from '@/components/AuthForm';
import { GiftIcon } from '@/components/AuthIcons';
import {
  attachReferralCode,
  type AttachResult,
  attachResultMessage,
  forgetReferralCode,
  rememberReferralCode,
} from '@/lib/referral';
import { normalizeReferralCode } from '@/lib/referral-code';
import { useSession } from '@/lib/session';
import { colors, fonts } from '@/theme';

/**
 * Opened by an invite link: https://www.ondemanders.com/invite/ABC123 (App Links / Universal
 * Links) or ondemanders://invite/ABC123. Without an account the code is kept for the sign-up
 * form; a signed-in account asks the server whether it can still use it.
 */
export default function InviteScreen() {
  const { code: raw } = useLocalSearchParams<{ code: string }>();
  const code = normalizeReferralCode(raw);
  const { session } = useSession();
  const signedIn = !!session;
  const [attached, setAttached] = useState<AttachResult | null>(null);
  const result = signedIn && !code ? 'invalid_code' : attached;

  useEffect(() => {
    if (!signedIn) {
      if (code) rememberReferralCode(code);
      router.replace('/signup');
      return;
    }
    if (!code) return;
    let cancelled = false;
    attachReferralCode(code).then((outcome) => {
      if (cancelled) return;
      forgetReferralCode();
      setAttached(outcome ?? 'existing_account');
    });
    return () => {
      cancelled = true;
    };
  }, [code, signedIn]);

  if (!signedIn || !result) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.text} />
      </View>
    );
  }

  return (
    <AuthScreen
      back={false}
      top={
        <>
          <View style={styles.icon}>
            <GiftIcon color={colors.accent} size={40} />
          </View>
          <AuthTitle>{result === 'attached' ? 'Invite accepted!' : 'Welcome back!'}</AuthTitle>
          <Text style={styles.body}>{attachResultMessage(result)}</Text>
        </>
      }
    >
      <PrimaryButton
        label={result === 'attached' ? 'Verify my account' : 'Continue'}
        onPress={() => router.replace(result === 'attached' ? '/verify' : '/')}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.authBackground,
  },
  icon: {
    marginTop: 64,
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(2, 249, 34, 0.1)',
  },
  body: {
    marginTop: 16,
    color: colors.authTextSoft,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
  },
});
