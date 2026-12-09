import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CheckIcon, ChevronLeftIcon, SearchIcon } from '@/components/AuthIcons';
import { countryFlag } from '@/lib/countries';
import { PHONE_COUNTRIES, type PhoneCountry } from '@/lib/phone';
import { colors, fonts } from '@/theme';

/** Lowercase without accents, so "cote" finds Côte d'Ivoire. */
function searchable(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const SEARCH_INDEX = PHONE_COUNTRIES.map((country) => ({
  country,
  key: `${searchable(country.name)} ${country.dialCode}`,
}));

/** A full-screen list of countries with their calling codes, searchable by name or code. */
export function CountryCodePicker({
  visible,
  selected,
  onSelect,
  onClose,
}: {
  visible: boolean;
  selected: string;
  onSelect: (code: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    const needle = searchable(query.trim());
    if (!needle) return PHONE_COUNTRIES;
    return SEARCH_INDEX.filter(({ key }) => key.includes(needle)).map((entry) => entry.country);
  }, [query]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={8}
            onPress={onClose}
            style={styles.back}
          >
            <ChevronLeftIcon color={colors.text} />
          </Pressable>
          <Text style={styles.title} accessibilityRole="header">
            Country code
          </Text>
        </View>
        <View style={styles.search}>
          <SearchIcon color={colors.authTextMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search country or code"
            placeholderTextColor={colors.authTextMuted}
            selectionColor={colors.accent}
            cursorColor={colors.text}
            autoCorrect={false}
            autoCapitalize="none"
            style={styles.searchInput}
            accessibilityLabel="Search country or code"
          />
        </View>
        <FlatList
          data={results}
          keyExtractor={(item) => item.code}
          renderItem={({ item }) => (
            <Row
              country={item}
              selected={item.code === selected}
              onPress={() => {
                onSelect(item.code);
                setQuery('');
                onClose();
              }}
            />
          )}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          initialNumToRender={20}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>No country matches “{query.trim()}”.</Text>
          }
        />
      </SafeAreaView>
    </Modal>
  );
}

function Row({
  country,
  selected,
  onPress,
}: {
  country: PhoneCountry;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${country.name} ${country.dialCode}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, selected && styles.rowSelected, pressed && styles.pressed]}
    >
      <Text style={styles.flag}>{countryFlag(country.code)}</Text>
      <Text style={styles.name} numberOfLines={1}>
        {country.name}
      </Text>
      <Text style={styles.dial}>{country.dialCode}</Text>
      {selected && <CheckIcon color={colors.accent} size={20} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.authBackground,
  },
  header: {
    height: 56,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  back: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 20,
  },
  search: {
    height: 48,
    marginHorizontal: 24,
    marginTop: 4,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.authInputBorder,
  },
  searchInput: {
    flex: 1,
    height: 48,
    paddingVertical: 0,
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  list: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 24,
  },
  row: {
    height: 52,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 8,
  },
  rowSelected: {
    backgroundColor: 'rgba(2, 249, 34, 0.08)',
  },
  pressed: {
    opacity: 0.7,
  },
  flag: {
    fontSize: 22,
  },
  name: {
    flex: 1,
    color: colors.authTextSoft,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
  dial: {
    color: colors.authTextMuted,
    fontFamily: fonts.medium,
    fontSize: 15,
  },
  empty: {
    marginTop: 24,
    color: colors.authTextMuted,
    fontFamily: fonts.regular,
    fontSize: 15,
    textAlign: 'center',
  },
});
