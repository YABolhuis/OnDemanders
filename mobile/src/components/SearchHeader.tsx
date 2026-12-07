import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect } from 'react';
import { BackHandler, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/theme';

/** Takes the place of the app header while searching. Android's back button closes it too. */
export function SearchHeader({
  value,
  onChangeText,
  onClose,
  placeholder,
}: {
  value: string;
  onChangeText: (text: string) => void;
  onClose: () => void;
  placeholder: string;
}) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  return (
    <View style={[styles.bar, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close search" hitSlop={8} onPress={onClose}>
          <Ionicons name="arrow-back" size={24} color={colors.headerText} />
        </Pressable>
        <View style={styles.field}>
          <Ionicons name="search" size={18} color={colors.authTextMuted} />
          <TextInput
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={colors.authTextMuted}
            accessibilityLabel="Search tasks"
            autoFocus
            autoCorrect={false}
            returnKeyType="search"
            selectionColor={colors.accent}
            style={styles.input}
          />
          {!!value && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={8}
              onPress={() => onChangeText('')}
            >
              <Ionicons name="close-circle" size={20} color={colors.authTextMuted} />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.header,
  },
  row: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
  },
  field: {
    flex: 1,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: colors.progressTrack,
  },
  input: {
    flex: 1,
    height: 40,
    padding: 0,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.headerText,
  },
});
