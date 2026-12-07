import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { type ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { useKeyboardHeight } from '@/lib/keyboard';
import {
  type HomeLocation,
  homeFromAddress,
  homeFromCurrentLocation,
  type LocationResult,
  RADIUS_OPTIONS,
  savePreferences,
  usePreferences,
} from '@/lib/preferences';
import { useSession } from '@/lib/session';
import { colors, fonts } from '@/theme';

type Busy = 'search' | 'locate' | 'save' | null;

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/account');
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const { session } = useSession();
  const saved = usePreferences();
  const [home, setHome] = useState<HomeLocation | null>(saved.home);
  const [radiusKm, setRadiusKm] = useState(saved.radiusKm);
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);

  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);

  // Android draws edge to edge, so the keyboard covers the form: scroll the focused field above it.
  const reveal = useCallback(() => {
    const field = TextInput.State.currentlyFocusedInput();
    if (!field || !keyboard) return;
    field.measureInWindow((_x, y, _width, height) => {
      const below = y + height + 80 - (Dimensions.get('screen').height - keyboard);
      if (below > 0) scroller.current?.scrollTo({ y: offset.current + below, animated: true });
    });
  }, [keyboard]);

  useEffect(() => {
    const frame = requestAnimationFrame(reveal);
    return () => cancelAnimationFrame(frame);
  }, [reveal]);

  async function resolve(kind: 'search' | 'locate', find: () => Promise<LocationResult>) {
    setBusy(kind);
    setError(null);
    const result = await find();
    setBusy(null);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setHome(result.home);
    setAddress('');
    Keyboard.dismiss();
  }

  async function save() {
    setBusy('save');
    setError(null);
    const failed = await savePreferences(home, radiusKm);
    setBusy(null);
    if (failed) setError(failed);
    else goBack();
  }

  const query = address.trim();
  const changed =
    radiusKm !== saved.radiusKm ||
    home?.latitude !== saved.home?.latitude ||
    home?.longitude !== saved.home?.longitude;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <View style={styles.headerRow}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={8} onPress={goBack}>
            <Ionicons name="chevron-back" size={26} color={colors.headerText} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle} accessibilityRole="header">
              Edit profile
            </Text>
            {!!session?.user.email && (
              <Text style={styles.headerSubtitle} numberOfLines={1}>
                {session.user.email}
              </Text>
            )}
          </View>
        </View>
      </View>

      <ScrollView
        ref={scroller}
        contentContainerStyle={[styles.content, { paddingBottom: 24 + (keyboard || insets.bottom) }]}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onScroll={(event) => {
          offset.current = event.nativeEvent.contentOffset.y;
        }}
      >
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Home location</Text>
          <Text style={styles.hint}>
            Available Tasks shows the tasks nearest to your home first.
          </Text>

          <View style={[styles.home, !home && styles.homeEmpty]}>
            <Ionicons name="home" size={20} color={home ? colors.primary : colors.muted} />
            <Text style={[styles.homeLabel, !home && styles.homeLabelEmpty]} numberOfLines={2}>
              {home ? home.label : 'No home location set yet'}
            </Text>
          </View>

          <Text style={styles.label}>Address</Text>
          <View style={styles.searchRow}>
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Street and town, e.g. Hoofdstraat, Warffum"
              placeholderTextColor={colors.muted}
              accessibilityLabel="Address"
              returnKeyType="search"
              autoComplete="street-address"
              onSubmitEditing={() => query && resolve('search', () => homeFromAddress(query))}
              onFocus={() => setTimeout(reveal, 50)}
              style={styles.input}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Look up address"
              accessibilityState={{ disabled: !query || !!busy }}
              disabled={!query || !!busy}
              onPress={() => resolve('search', () => homeFromAddress(query))}
              style={({ pressed }) => [
                styles.searchButton,
                (!query || !!busy) && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              {busy === 'search' ? (
                <ActivityIndicator color={colors.primaryText} />
              ) : (
                <Ionicons name="search" size={20} color={colors.primaryText} />
              )}
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !!busy }}
            disabled={!!busy}
            onPress={() => resolve('locate', homeFromCurrentLocation)}
            style={({ pressed }) => [styles.locate, pressed && styles.pressed]}
          >
            {busy === 'locate' ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <Ionicons name="locate" size={18} color={colors.primary} />
            )}
            <Text style={styles.locateText}>Use my current location</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Task radius</Text>
          <Text style={styles.hint}>
            {home
              ? `You see tasks up to ${radiusKm} km from your home.`
              : `Once your home is set, you see tasks up to ${radiusKm} km from it.`}
          </Text>
          <View style={styles.radii} accessibilityRole="radiogroup">
            {RADIUS_OPTIONS.map((option) => {
              const selected = option === radiusKm;
              return (
                <Pressable
                  key={option}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  onPress={() => setRadiusKm(option)}
                  style={[styles.radius, selected && styles.radiusSelected]}
                >
                  <Text style={[styles.radiusText, selected && styles.radiusTextSelected]}>
                    {option} km
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {error && (
          <View style={styles.error}>
            <Ionicons name="alert-circle" size={20} color={colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.actions}>
          {busy === 'save' ? (
            <View style={styles.saving}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.savingText}>Saving…</Text>
            </View>
          ) : (
            <Button label="Save" disabled={!changed || !!busy} onPress={save} style={styles.save} />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.screen,
  },
  header: {
    backgroundColor: colors.header,
  },
  headerRow: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 10,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: fonts.title,
    fontSize: 19,
    color: colors.headerText,
  },
  headerSubtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.authTextMuted,
  },
  content: {
    paddingTop: 8,
  },
  card: {
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 18,
    backgroundColor: colors.surface,
  },
  cardTitle: {
    fontFamily: fonts.title,
    fontSize: 15,
    color: colors.ink,
  },
  hint: {
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkSoft,
  },
  home: {
    marginTop: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 8,
    backgroundColor: colors.primarySoft,
  },
  homeEmpty: {
    backgroundColor: colors.input,
  },
  homeLabel: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.ink,
  },
  homeLabelEmpty: {
    fontFamily: fonts.body,
    color: colors.muted,
  },
  label: {
    marginTop: 16,
    marginBottom: 6,
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.ink,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: colors.input,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.ink,
  },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  locate: {
    marginTop: 12,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.line,
  },
  locateText: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.primary,
  },
  radii: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  radius: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
  },
  radiusSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  radiusText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.inkSoft,
  },
  radiusTextSelected: {
    fontFamily: fonts.bodyBold,
    color: colors.primary,
  },
  error: {
    marginHorizontal: 14,
    marginTop: 8,
    padding: 12,
    flexDirection: 'row',
    gap: 8,
    borderRadius: 8,
    backgroundColor: '#FDECEC',
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  actions: {
    marginTop: 16,
    marginHorizontal: 14,
  },
  save: {
    height: 46,
  },
  saving: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  savingText: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.primary,
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.8,
  },
});
