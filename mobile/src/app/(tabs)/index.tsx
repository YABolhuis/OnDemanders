import { router } from 'expo-router';
import { type ComponentProps, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppHeader } from '@/components/AppHeader';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { OpenBriefcase } from '@/components/Illustrations';
import { TaskCard } from '@/components/TaskCard';
import { TaskListItem } from '@/components/TaskListItem';
import { kilometres, useDevicePosition } from '@/lib/distance';
import { usePreferences } from '@/lib/preferences';
import { type Task, TASKS, useTasks } from '@/lib/tasks';
import { colors, fonts } from '@/theme';

const editProfile = () => router.push('/profile');

type Listed = { task: Task; km: number | null };

export default function AvailableTasksScreen() {
  const { accepted, accept } = useTasks();
  const { home, radiusKm } = usePreferences();
  const device = useDevicePosition(!home);
  const origin = home ?? device;
  const [details, setDetails] = useState<Listed | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [menuTask, setMenuTask] = useState<Listed | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const tasks = useMemo<Listed[]>(() => {
    const measured = TASKS.map((task) => ({
      task,
      km: origin ? kilometres(origin, task.coordinate) : null,
    }));
    if (!origin) return measured;
    return measured
      .filter(({ km }) => !home || (km ?? 0) <= radiusKm)
      .sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
  }, [origin, home, radiusKm]);

  const openDetails = (item: Listed) => {
    setDetails(item);
    setDetailsOpen(true);
  };

  const menuActions: { icon: ComponentProps<typeof Ionicons>['name']; label: string; run: (task: Listed) => void }[] = [
    { icon: 'document-text-outline', label: 'View details', run: openDetails },
    {
      icon: 'map-outline',
      label: 'Show on map',
      run: ({ task }) => router.navigate({ pathname: '/explore', params: { task: task.id } }),
    },
  ];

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

      {!home && (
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
          style={styles.list}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={Gap}
          renderItem={({ item }) => (
            <TaskListItem
              task={item.task}
              km={item.km}
              accepted={accepted.includes(item.task.id)}
              onPress={() => openDetails(item)}
              onMenu={() => {
                setMenuTask(item);
                setMenuOpen(true);
              }}
            />
          )}
        />
      )}

      <BottomSheet visible={detailsOpen} onClose={() => setDetailsOpen(false)}>
        {details && (
          <>
            <Text style={styles.sheetTitle}>{details.task.place}</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <TaskCard
                task={details.task}
                accepted={accepted.includes(details.task.id)}
                onAccept={() => accept(details.task.id)}
                distance={details.km}
                distanceFrom={home ? 'home' : undefined}
              />
            </ScrollView>
          </>
        )}
      </BottomSheet>

      <BottomSheet visible={menuOpen} onClose={() => setMenuOpen(false)} fit>
        {menuTask && (
          <>
            <Text style={styles.sheetTitle} numberOfLines={1}>
              {menuTask.task.title}
            </Text>
            {menuActions.map((action) => (
              <Pressable
                key={action.label}
                accessibilityRole="button"
                onPress={() => {
                  setMenuOpen(false);
                  action.run(menuTask);
                }}
                style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}
              >
                <Ionicons name={action.icon} size={21} color={colors.ink} />
                <Text style={styles.menuLabel}>{action.label}</Text>
              </Pressable>
            ))}
          </>
        )}
      </BottomSheet>
    </View>
  );
}

function Gap() {
  return <View style={styles.gap} />;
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
    backgroundColor: colors.input,
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 8,
  },
  gap: {
    height: 8,
  },
  emptyButton: {
    alignSelf: 'center',
    height: 42,
    marginTop: 18,
    paddingHorizontal: 24,
  },
  sheetTitle: {
    marginBottom: 14,
    fontFamily: fonts.title,
    fontSize: 15,
    color: colors.muted,
  },
  menuRow: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  menuLabel: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.ink,
  },
});
