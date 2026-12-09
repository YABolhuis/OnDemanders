import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BottomSheet } from '@/components/BottomSheet';
import { useVerification } from '@/lib/verification';
import { colors, fonts } from '@/theme';

export function VerifyPrompt({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <BottomSheet visible={visible} onClose={onClose} fit>
      <View style={styles.content}>
        <View style={styles.icon}>
          <Ionicons name="shield-checkmark" size={30} color={colors.primary} />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          Verify your account
        </Text>
        <Text style={styles.text}>
          Please verify your email address and phone number to start using all OnDemanders
          features.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            onClose();
            router.push('/verify');
          }}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonText}>Verify Account</Text>
        </Pressable>
      </View>
    </BottomSheet>
  );
}

/**
 * For actions that need a verified account (responding to or posting a task): `guard(action)`
 * runs the action when verified and asks the person to verify otherwise. The server enforces the
 * same rule; this only saves a round trip and explains why.
 */
export function useVerificationGate() {
  const { verified } = useVerification();
  const [open, setOpen] = useState(false);
  const guard = useCallback(
    (action: () => void) => {
      if (verified) action();
      else setOpen(true);
    },
    [verified],
  );
  return {
    verified,
    guard,
    ask: () => setOpen(true),
    prompt: <VerifyPrompt visible={open} onClose={() => setOpen(false)} />,
  };
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
    alignItems: 'center',
  },
  icon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  title: {
    marginTop: 14,
    fontFamily: fonts.title,
    fontSize: 20,
    color: colors.ink,
  },
  text: {
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkSoft,
    textAlign: 'center',
  },
  button: {
    marginTop: 20,
    alignSelf: 'stretch',
    height: 48,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  buttonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.primaryText,
  },
  pressed: {
    opacity: 0.85,
  },
});
