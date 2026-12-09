import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, type TextInputInstance, View } from 'react-native';

import {
  AuthScreen,
  AuthTitle,
  FormMessage,
  GoogleButton,
  LineField,
  OrDivider,
  OutlineButton,
  PhoneField,
  PrimaryButton,
  TermsCheckbox,
} from '@/components/AuthForm';
import {
  type AuthMessage,
  looksLikeEmail,
  messages,
  MIN_PASSWORD_LENGTH,
  signInWithGoogle,
  signUpWithEmail,
} from '@/lib/auth';
import { DEFAULT_PHONE_COUNTRY, toE164 } from '@/lib/phone';
import { checkReferralCode, deviceId, useReferralCodeField } from '@/lib/referral';
import { colors, fonts } from '@/theme';

export default function SignUpScreen() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneCountry, setPhoneCountry] = useState(DEFAULT_PHONE_COUNTRY);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [referral, setReferral] = useReferralCodeField();
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [busy, setBusy] = useState<'google' | 'email' | null>(null);
  const [message, setMessage] = useState<AuthMessage | null>(null);
  const [confirmationSentTo, setConfirmationSentTo] = useState<string | null>(null);
  const lastNameRef = useRef<TextInputInstance>(null);
  const emailRef = useRef<TextInputInstance>(null);
  const phoneRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const referralRef = useRef<TextInputInstance>(null);
  const e164 = toE164(phoneCountry, phone);

  async function continueWithGoogle() {
    setBusy('google');
    setMessage(null);
    setMessage(await signInWithGoogle());
    setBusy(null);
  }

  async function signUp() {
    setMessage(null);
    if (!firstName.trim() || !lastName.trim()) return setMessage(messages.missingName);
    if (!email.trim() || !password) return setMessage(messages.missingSignUpFields);
    if (!looksLikeEmail(email.trim())) return setMessage(messages.invalidEmail);
    if (!e164) return setMessage(messages.invalidPhone);
    if (password.length < MIN_PASSWORD_LENGTH) return setMessage(messages.passwordTooShort);
    if (!termsAccepted) return setMessage(messages.termsRequired);

    setBusy('email');
    // An unknown code is pointed out before the account exists; the server checks it again.
    if (referral && (await checkReferralCode(referral)) === false) {
      setBusy(null);
      return setMessage(messages.invalidReferralCode);
    }
    const result = await signUpWithEmail({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: e164,
      password,
      referralCode: referral || null,
      deviceId: await deviceId(),
    });
    setBusy(null);
    if ('error' in result) {
      setMessage(result.error);
    } else {
      setConfirmationSentTo(result.confirmationSentTo);
    }
  }

  if (confirmationSentTo) {
    return <ConfirmationNotice email={confirmationSentTo} />;
  }

  return (
    <AuthScreen top={<AuthTitle>{'Create\nAccount'}</AuthTitle>}>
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
              textContentType="givenName"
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
              textContentType="familyName"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => emailRef.current?.focus()}
            />
          </View>
        </View>
        <LineField
          ref={emailRef}
          icon="mail"
          valid={looksLikeEmail(email.trim())}
          placeholder="Email address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => phoneRef.current?.focus()}
        />
        <PhoneField
          ref={phoneRef}
          country={phoneCountry}
          onCountryChange={setPhoneCountry}
          valid={!!e164}
          value={phone}
          onChangeText={setPhone}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <LineField
          ref={passwordRef}
          icon="lock"
          password
          placeholder="Password"
          accessibilityHint={`At least ${MIN_PASSWORD_LENGTH} characters`}
          value={password}
          onChangeText={setPassword}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => referralRef.current?.focus()}
        />
        <LineField
          ref={referralRef}
          icon="gift"
          placeholder="Referral code (optional)"
          value={referral}
          onChangeText={setReferral}
          autoCapitalize="characters"
          autoCorrect={false}
          returnKeyType="done"
        />
        <TermsCheckbox checked={termsAccepted} onChange={setTermsAccepted} />
      </View>

      {message && (
        <View style={styles.message}>
          <FormMessage message={message} />
        </View>
      )}
      <PrimaryButton
        label="Sign up"
        onPress={signUp}
        busy={busy === 'email'}
        disabled={busy !== null}
        style={styles.signUp}
      />
      <OrDivider />
      <GoogleButton
        onPress={continueWithGoogle}
        busy={busy === 'google'}
        disabled={busy !== null}
      />
      <OutlineButton
        label="Log in"
        onPress={() => router.replace('/login')}
        style={styles.switch}
      />
    </AuthScreen>
  );
}

function ConfirmationNotice({ email }: { email: string }) {
  return (
    <AuthScreen
      top={
        <>
          <AuthTitle>{'Check your\nemail'}</AuthTitle>
          <Text style={styles.body}>
            We sent a confirmation link to <Text style={styles.emphasis}>{email}</Text>. Open it on
            this phone to activate your account and sign in.
          </Text>
          <Text style={styles.translation}>
            We hebben een bevestigingslink naar dit e-mailadres gestuurd. Open die link op deze
            telefoon om je account te activeren en in te loggen.
          </Text>
          <Text style={styles.hint}>
            Nothing in your inbox after a few minutes? Check your spam folder.
          </Text>
        </>
      }
    >
      <PrimaryButton label="Go to log in" onPress={() => router.replace('/login')} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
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
  signUp: {
    marginTop: 28,
  },
  switch: {
    marginTop: 12,
  },
  body: {
    marginTop: 24,
    color: colors.authTextSoft,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
  },
  emphasis: {
    color: colors.text,
    fontFamily: fonts.bold,
  },
  translation: {
    marginTop: 8,
    color: colors.authTextMuted,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
  },
  hint: {
    marginTop: 24,
    color: colors.authTextMuted,
    fontFamily: fonts.regular,
    fontSize: 14,
  },
});
