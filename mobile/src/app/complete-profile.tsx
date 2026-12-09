import { useRef, useState } from 'react';
import { StyleSheet, Text, type TextInputInstance, View } from 'react-native';

import {
  AuthScreen,
  AuthTitle,
  FormMessage,
  LineField,
  OutlineButton,
  PhoneField,
  PrimaryButton,
  TermsCheckbox,
} from '@/components/AuthForm';
import { type AuthMessage, messages } from '@/lib/auth';
import { splitPhone, toE164 } from '@/lib/phone';
import { completeProfile, profileDraft } from '@/lib/profile';
import {
  attachReferralCode,
  forgetReferralCode,
  useReferralCodeField,
} from '@/lib/referral';
import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { colors, fonts } from '@/theme';

/** Accounts this young can still use a referral code; the server has the final say. */
const REFERRAL_WINDOW_MS = 24 * 60 * 60 * 1000;

/**
 * After the first Google sign-in (and for accounts from before these details were asked): the
 * name, phone number and terms the email sign-up form asks for, without a password.
 */
export default function CompleteProfileScreen() {
  const { session } = useSession();
  const user = session?.user;
  const [draft] = useState(() => profileDraft(user));
  const [firstName, setFirstName] = useState(draft.firstName);
  const [lastName, setLastName] = useState(draft.lastName);
  const [phoneCountry, setPhoneCountry] = useState(() => splitPhone(draft.phone).country);
  const [phone, setPhone] = useState(() => splitPhone(draft.phone).national);
  const [referral, setReferral] = useReferralCodeField();
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<AuthMessage | null>(null);
  const lastNameRef = useRef<TextInputInstance>(null);
  const phoneRef = useRef<TextInputInstance>(null);
  const e164 = toE164(phoneCountry, phone);
  const [newAccount] = useState(
    () => !!user && Date.now() - Date.parse(user.created_at) < REFERRAL_WINDOW_MS,
  );

  async function save() {
    setMessage(null);
    if (!firstName.trim() || !lastName.trim()) return setMessage(messages.missingName);
    if (!e164) return setMessage(messages.invalidPhone);
    if (!termsAccepted) return setMessage(messages.termsRequired);

    setBusy(true);
    if (newAccount && referral) {
      const result = await attachReferralCode(referral);
      if (result === 'invalid_code' || result === 'self_referral') {
        setBusy(false);
        return setMessage(
          result === 'invalid_code' ? messages.invalidReferralCode : messages.selfReferral,
        );
      }
      if (result) forgetReferralCode();
    }
    const error = await completeProfile({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: e164,
    });
    setBusy(false);
    if (error) {
      console.warn('Completing the profile failed', error);
      setMessage(messages.saveFailed);
    }
  }

  return (
    <AuthScreen
      back={false}
      top={
        <>
          <AuthTitle>{'Complete your\nprofile'}</AuthTitle>
          <Text style={styles.subtitle}>
            Just a few details before you start. We&apos;ll verify your phone number later.
          </Text>
        </>
      }
    >
      <View style={styles.fields}>
        <View style={styles.nameRow}>
          <View style={styles.nameField}>
            <LineField
              icon="person"
              placeholder="First name"
              value={firstName}
              onChangeText={setFirstName}
              autoCapitalize="words"
              autoComplete="given-name"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => lastNameRef.current?.focus()}
            />
          </View>
          <View style={styles.nameField}>
            <LineField
              ref={lastNameRef}
              icon="person"
              placeholder="Last name"
              value={lastName}
              onChangeText={setLastName}
              autoCapitalize="words"
              autoComplete="family-name"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => phoneRef.current?.focus()}
            />
          </View>
        </View>
        <PhoneField
          ref={phoneRef}
          country={phoneCountry}
          onCountryChange={setPhoneCountry}
          valid={!!e164}
          value={phone}
          onChangeText={setPhone}
          returnKeyType="done"
        />
        {newAccount && (
          <LineField
            icon="gift"
            placeholder="Referral code (optional)"
            value={referral}
            onChangeText={setReferral}
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="done"
          />
        )}
        <TermsCheckbox checked={termsAccepted} onChange={setTermsAccepted} />
      </View>
      {message && (
        <View style={styles.message}>
          <FormMessage message={message} />
        </View>
      )}
      <PrimaryButton
        label="Continue"
        onPress={save}
        busy={busy}
        disabled={busy}
        style={styles.continue}
      />
      <OutlineButton
        label="Log out"
        onPress={() => supabase.auth.signOut()}
        disabled={busy}
        style={styles.logOut}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    marginTop: 16,
    color: colors.authTextSoft,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
  },
  fields: {
    gap: 20,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 20,
  },
  nameField: {
    flex: 1,
  },
  message: {
    marginTop: 16,
  },
  continue: {
    marginTop: 28,
  },
  logOut: {
    marginTop: 12,
  },
});
