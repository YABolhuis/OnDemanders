import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

type Props<T extends string> = {
  tabs: { key: T; label: string; badge?: number }[];
  active: T;
  onChange: (key: T) => void;
};

export function TopTabs<T extends string>({ tabs, active, onChange }: Props<T>) {
  return (
    <View style={styles.bar} accessibilityRole="tablist">
      {tabs.map((tab) => {
        const selected = tab.key === active;
        return (
          <Pressable
            key={tab.key}
            style={styles.tab}
            onPress={() => onChange(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
          >
            <View style={styles.labelRow}>
              <Text style={[styles.label, selected && styles.labelActive]}>{tab.label}</Text>
              {!!tab.badge && (
                <View style={styles.badge} accessibilityLabel={`${tab.badge} unread`}>
                  <Text style={styles.badgeText}>{tab.badge}</Text>
                </View>
              )}
            </View>
            <View style={[styles.underline, selected && styles.underlineActive]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 15,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.muted,
    paddingBottom: 13,
  },
  labelActive: {
    color: colors.ink,
  },
  labelRow: {
    flexDirection: 'row',
    gap: 6,
  },
  badge: {
    minWidth: 18,
    height: 18,
    marginTop: 1,
    paddingHorizontal: 5,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  badgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: colors.primaryText,
  },
  underline: {
    alignSelf: 'stretch',
    height: 3,
    borderRadius: 1.5,
  },
  underlineActive: {
    backgroundColor: colors.primary,
  },
});
