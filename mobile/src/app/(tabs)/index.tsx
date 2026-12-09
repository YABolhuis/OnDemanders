import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { OpenBriefcase } from '@/components/Illustrations';
import { SearchHeader } from '@/components/SearchHeader';
import { TaskList } from '@/components/TaskList';
import { useKeyboardHeight } from '@/lib/keyboard';
import { matchesSearch, nearestFirst, useTaskOrigin } from '@/lib/nearby';
import { TASKS, useTasks } from '@/lib/tasks';
import { useVerification } from '@/lib/verification';
import { colors, fonts } from '@/theme';

const editProfile = () => router.push('/profile');

export default function AvailableTasksScreen() {
  const { favourites } = useTasks();
  const { home, radiusKm, origin } = useTaskOrigin();
  const { status, verified } = useVerification();
  const keyboard = useKeyboardHeight();
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const search = query.trim();

  const closeSearch = useCallback(() => {
    setSearching(false);
    setQuery('');
  }, []);

  const nearby = useMemo(
    () => nearestFirst(TASKS, origin).filter(({ km }) => !home || (km ?? 0) <= radiusKm),
    [origin, home, radiusKm],
  );
  const tasks = useMemo(() => nearby.filter(({ task }) => matchesSearch(task, search)), [nearby, search]);

  return (
    <View style={styles.screen}>
      {searching ? (
        <SearchHeader
          value={query}
          onChangeText={setQuery}
          onClose={closeSearch}
          placeholder="Search tasks, places, categories"
        />
      ) : (
        <AppHeader
          title="Available Tasks"
          actions={[
            {
              icon: 'heart-outline',
              label: 'Favourite tasks',
              badge: favourites.length,
              onPress: () => router.push('/favourites'),
            },
            { icon: 'search-outline', label: 'Search', onPress: () => setSearching(true) },
          ]}
        />
      )}
      <View style={styles.filterBar}>
        <Pressable
          onPress={editProfile}
          style={styles.filters}
          accessibilityRole="button"
          accessibilityLabel={
            home ? `Filters: within ${radiusKm} km of ${home.label}` : 'Filters: set your home location'
          }
          hitSlop={8}
        >
          <Ionicons name="options-outline" size={20} color={colors.primary} />
          <Text style={styles.filtersLabel}>Filters</Text>
          {home && (
            <View style={styles.radius}>
              <Ionicons name="home-outline" size={12} color={colors.primary} />
              <Text style={styles.radiusText}>{radiusKm} km</Text>
            </View>
          )}
        </Pressable>
        <Text style={styles.count}>
          Showing {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
        </Text>
      </View>

      {!home && !searching && (
        <Pressable
          onPress={editProfile}
          accessibilityRole="button"
          style={({ pressed }) => [styles.banner, pressed && styles.pressed]}
        >
          <View style={styles.bannerIcon}>
            <Ionicons name="home" size={20} color={colors.primaryText} />
          </View>
          <View style={styles.bannerText}>
            <Text style={styles.bannerTitle}>Set your home location</Text>
            <Text style={styles.bannerBody}>
              See the tasks nearest to your home first, within the distance you choose.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.primary} />
        </Pressable>
      )}

      {status && !verified && !searching && (
        <Pressable
          onPress={() => router.push('/verify')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.banner, styles.verifyBanner, pressed && styles.pressed]}
        >
          <View style={[styles.bannerIcon, styles.verifyIcon]}>
            <Ionicons name="shield-checkmark" size={20} color={colors.primaryText} />
          </View>
          <View style={styles.bannerText}>
            <Text style={styles.bannerTitle}>Verify your account</Text>
            <Text style={styles.bannerBody}>
              Verify your email address and phone number to respond to tasks and earn free contact
              credits.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.price} />
        </Pressable>
      )}

      {tasks.length > 0 ? (
        <TaskList items={tasks} bottomInset={keyboard} />
      ) : (
        <View style={[styles.empty, { paddingBottom: keyboard }]}>
          {search && nearby.length > 0 ? (
            <EmptyState
              illustration={<Ionicons name="search" size={44} color={colors.muted} />}
              title={`No tasks match "${search}"`}
              subtitle={
                home
                  ? `Try another word, or look further than ${radiusKm} km from home.`
                  : 'Try another word, like a place or a category.'
              }
            />
          ) : (
            <EmptyState
              illustration={<OpenBriefcase />}
              title={home ? `No tasks within ${radiusKm} km` : 'No Tasks Available'}
              subtitle={
                home
                  ? `There are no tasks within ${radiusKm} km of ${home.label} right now. Try a larger radius.`
                  : 'Try adjusting your filters.'
              }
            >
              {home && <Button label="Change radius" onPress={editProfile} style={styles.emptyButton} />}
            </EmptyState>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.screen,
  },
  filterBar: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  filters: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filtersLabel: {
    marginLeft: 8,
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.primary,
  },
  radius: {
    marginLeft: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: 4,
    backgroundColor: colors.primarySoft,
  },
  radiusText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.primary,
  },
  count: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.muted,
  },
  banner: {
    margin: 12,
    marginBottom: 4,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  bannerIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  verifyBanner: {
    borderColor: colors.price,
    backgroundColor: '#FDEBE1',
  },
  verifyIcon: {
    backgroundColor: colors.price,
  },
  bannerText: {
    flex: 1,
  },
  bannerTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.ink,
  },
  bannerBody: {
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkSoft,
  },
  pressed: {
    opacity: 0.8,
  },
  empty: {
    flex: 1,
  },
  emptyButton: {
    alignSelf: 'center',
    height: 42,
    marginTop: 18,
    paddingHorizontal: 24,
  },
});
