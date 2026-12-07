import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { TaskList } from '@/components/TaskList';
import { nearestFirst, useTaskOrigin } from '@/lib/nearby';
import { TASKS, useTasks } from '@/lib/tasks';
import { colors, fonts } from '@/theme';

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function FavouritesScreen() {
  const insets = useSafeAreaInsets();
  const { favourites } = useTasks();
  const { home, origin } = useTaskOrigin();
  // Unlike Available Tasks, favourites stay listed however far away they are.
  const items = useMemo(
    () => nearestFirst(TASKS.filter((task) => favourites.includes(task.id)), origin),
    [favourites, origin],
  );

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <View style={styles.headerRow}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={8} onPress={goBack}>
            <Ionicons name="chevron-back" size={26} color={colors.headerText} />
          </Pressable>
          <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
            Favourite tasks
          </Text>
        </View>
      </View>
      <View style={styles.countBar}>
        <Ionicons name="heart" size={18} color={colors.primary} />
        <Text style={styles.count}>
          {items.length} {items.length === 1 ? 'favourite' : 'favourites'}
        </Text>
      </View>

      {items.length > 0 ? (
        <TaskList items={items} fromHome={!!home} bottomInset={insets.bottom} />
      ) : (
        <EmptyState
          illustration={<Ionicons name="heart-outline" size={48} color={colors.muted} />}
          title="No favourites yet"
          subtitle="Tap the heart on a task in Available Tasks to save it here."
        />
      )}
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
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 10,
  },
  title: {
    flex: 1,
    fontFamily: fonts.title,
    fontSize: 19,
    color: colors.headerText,
  },
  countBar: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  count: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.inkSoft,
  },
});
