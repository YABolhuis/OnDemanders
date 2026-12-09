import { Lato_400Regular, Lato_700Bold } from '@expo-google-fonts/lato';
import { Montserrat_600SemiBold, Montserrat_700Bold } from '@expo-google-fonts/montserrat';
import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  useFonts,
} from '@expo-google-fonts/outfit';
import type { User } from '@supabase/supabase-js';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, View } from 'react-native';

import { LoadingScreen } from '@/components/LoadingScreen';
import { NotificationsProvider } from '@/lib/notifications';
import { hasCompletedOnboarding } from '@/lib/onboarding';
import { hasCompletedProfile } from '@/lib/profile';
import {
  attachReferralCode,
  attachResultMessage,
  captureInstallReferrer,
  forgetReferralCode,
  usePendingReferralCode,
} from '@/lib/referral';
import { SessionProvider, useSession } from '@/lib/session';
import { TasksProvider } from '@/lib/tasks';
import { VerificationProvider } from '@/lib/verification';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    captureInstallReferrer();
  }, []);

  return (
    <SessionProvider>
      <VerificationProvider>
        <NotificationsProvider>
          <TasksProvider>
            <RootStack />
            <StatusBar style="light" />
          </TasksProvider>
        </NotificationsProvider>
      </VerificationProvider>
    </SessionProvider>
  );
}

/**
 * A code stored before signing in (invite link, install referrer, typed before the Google sign-in)
 * is attached once the account has its details; the server decides whether it still counts.
 */
function usePendingReferralSync(user: User | undefined, ready: boolean) {
  const pending = usePendingReferralCode();
  const tried = useRef<string | null>(null);
  useEffect(() => {
    if (!user || !ready || !pending || tried.current === `${user.id}:${pending}`) return;
    tried.current = `${user.id}:${pending}`;
    attachReferralCode(pending).then((result) => {
      if (!result) return;
      forgetReferralCode();
      if (result === 'invalid_code' || result === 'self_referral' || result === 'existing_account') {
        Alert.alert('Referral code', attachResultMessage(result));
      }
    });
  }, [user, ready, pending]);
}

function RootStack() {
  const [fontsLoaded, fontError] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    Lato_400Regular,
    Lato_700Bold,
  });
  const { session, loading: sessionLoading } = useSession();
  const [loaderDone, setLoaderDone] = useState(false);
  const fontsReady = fontsLoaded || !!fontError;
  const profiled = hasCompletedProfile(session?.user);
  const onboarded = hasCompletedOnboarding(session?.user);
  const home = !session
    ? '/welcome'
    : !profiled
      ? '/complete-profile'
      : onboarded
        ? '/'
        : '/onboarding';
  usePendingReferralSync(session?.user, profiled);

  // The native splash is a plain dark screen; hand over to the animated loader as soon as
  // its font can render.
  useEffect(() => {
    if (fontsReady) {
      SplashScreen.hide();
    }
  }, [fontsReady]);

  const finishLoader = useCallback(() => setLoaderDone(true), []);

  if (!fontsReady) {
    return null;
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {!sessionLoading && (
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Protected guard={!session} redirectTo={home}>
            <Stack.Screen name="welcome" />
            <Stack.Screen name="signup" />
            <Stack.Screen name="login" />
          </Stack.Protected>
          <Stack.Protected guard={!!session && !profiled} redirectTo={home}>
            <Stack.Screen name="complete-profile" />
          </Stack.Protected>
          <Stack.Protected guard={!!session && profiled && !onboarded} redirectTo={home}>
            <Stack.Screen name="onboarding/index" />
            <Stack.Screen name="onboarding/work-type" />
          </Stack.Protected>
          <Stack.Protected guard={!!session && profiled && onboarded} redirectTo={home}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="chat/[id]" />
            <Stack.Screen name="profile" />
            <Stack.Screen name="favourites" />
            <Stack.Screen name="task/[id]" />
            <Stack.Screen name="verify" />
            <Stack.Screen name="referrals" />
          </Stack.Protected>
          <Stack.Screen name="auth/callback" />
          <Stack.Screen name="invite/[code]" />
        </Stack>
      )}
      {!loaderDone && <LoadingScreen ready={!sessionLoading} onFinished={finishLoader} />}
    </View>
  );
}
