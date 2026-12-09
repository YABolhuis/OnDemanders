import Ionicons from '@expo/vector-icons/Ionicons';
import { type Href, router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/theme';

/** The dark header of a pushed screen: back arrow, title and an optional line under it. */
export function ScreenHeader({
  title,
  subtitle,
  fallback = '/',
}: {
  title: string;
  subtitle?: string;
  /** Where back goes when the screen was opened directly, e.g. from a link. */
  fallback?: Href;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={8}
          onPress={() => (router.canGoBack() ? router.back() : router.replace(fallback))}
        >
          <Ionicons name="chevron-back" size={26} color={colors.headerText} />
        </Pressable>
        <View style={styles.text}>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          {!!subtitle && (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.header,
  },
  row: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 10,
  },
  text: {
    flex: 1,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 19,
    color: colors.headerText,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.authTextMuted,
  },
});
