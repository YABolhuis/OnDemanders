import { router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { OpenBriefcase } from '@/components/Illustrations';
import { TaskCard } from '@/components/TaskCard';
import { kilometres, useDevicePosition } from '@/lib/distance';
import { usePreferences } from '@/lib/preferences';
import { TASKS, useTasks } from '@/lib/tasks';
import { colors, fonts } from '@/theme';

const editProfile = () => router.push('/profile');

export default function AvailableTasksScreen() {
  const { accepted, accept } = useTasks();
  const { home, radiusKm } = usePreferences();
  const device = useDevicePosition(!home);
  const origin = home ?? device;

  const tasks = useMemo(() => {
    const measured = TASKS.map((task) => ({
      task,
      km: origin ? kilometres(origin, task.coordinate) : null,
    }));
    if (!origin) return measured;
    return measured
      .filter(({ km }) => !home || (km ?? 0) <= radiusKm)
      .sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
  }, [origin, home, radiusKm]);

  return (
    <View style={styles.screen}>
      <AppHeader
        title="Available Tasks"
        actions={[
          { icon: 'bookmark-outline', label: 'Saved tasks' },
          { icon: 'search-outline', label: 'Search' },
        ]}
      />
      <View style={styles.filterBar}>
        <Pressable style={styles.filters} accessibilityRole="button" hitSlop={8}>
          <Ionicons name="options-outline" size={20} color={colors.primary} />
          <Text style={styles.filtersLabel}>Filters</Text>
        </Pressable>
        <Text style={styles.count}>
          Showing {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
        </Text>
      </View>

      {home ? (
        <Pressable
          onPress={editProfile}
          accessibilityRole="button"
          accessibilityLabel={`Within ${radiusKm} km of ${home.label}. Change`}
          style={({ pressed }) => [styles.area, pressed && styles.pressed]}
        >
          <Ionicons name="home-outline" size={16} color={colors.inkSoft} />
          <Text style={styles.areaText} numberOfLines={1}>
            Within {radiusKm} km of {home.label}
          </Text>
          <Text style={styles.areaLink}>Change</Text>
        </Pressable>
      ) : (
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

      {tasks.length === 0 ? (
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
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={({ task }) => task.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <TaskCard
                task={item.task}
                accepted={accepted.includes(item.task.id)}
                onAccept={() => accept(item.task.id)}
                distance={item.km}
                distanceFrom={home ? 'home' : undefined}
              />
            </View>
          )}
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
  count: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.muted,
  },
  area: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  areaText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.inkSoft,
  },
  areaLink: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.primary,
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
  list: {
    paddingTop: 8,
    paddingBottom: 16,
  },
  item: {
    marginBottom: 8,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: colors.surface,
  },
  emptyButton: {
    alignSelf: 'center',
    height: 42,
    marginTop: 18,
    paddingHorizontal: 24,
  },
});
