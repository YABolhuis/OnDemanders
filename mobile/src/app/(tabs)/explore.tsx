import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { AppHeader } from '@/components/AppHeader';
import { BottomSheet } from '@/components/BottomSheet';
import { ExploreMap, type ExploreMapHandle } from '@/components/ExploreMap';
import { openTask } from '@/components/TaskList';
import { TaskListItem } from '@/components/TaskListItem';
import type { MapPoint } from '@/lib/clusters';
import { nearestFirst, useTaskOrigin } from '@/lib/nearby';
import { TASKS, taskById, useTasks } from '@/lib/tasks';
import { colors, fonts } from '@/theme';

const POINTS: MapPoint[] = TASKS.map((task) => ({ id: task.id, ...task.coordinate }));

export default function ExploreScreen() {
  const [map, setMap] = useState<ExploreMapHandle | null>(null);
  const onReady = useCallback((handle: ExploreMapHandle) => setMap(handle), []);
  const [openIds, setOpenIds] = useState<string[]>([]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const shown = TASKS.filter((task) => openIds.includes(task.id));
  const places = [...new Set(shown.map((task) => task.place))];
  const { accepted } = useTasks();
  const { origin } = useTaskOrigin();

  // Tasks on the same spot can't be split by zooming, so those are listed in a sheet first.
  const openTasks = useCallback((ids: string[]) => {
    if (ids.length === 1) {
      openTask(ids[0]);
      return;
    }
    setOpenIds(ids);
    setSheetOpen(true);
  }, []);

  // "Show on map" in the task list links here with the task to zoom in on.
  const { task: focusId } = useLocalSearchParams<{ task?: string }>();
  useEffect(() => {
    const task = taskById(focusId);
    if (!map || !task) return;
    map.focus(task.coordinate.latitude, task.coordinate.longitude);
    router.setParams({ task: undefined });
  }, [map, focusId]);

  return (
    <View style={styles.screen}>
      <AppHeader
        title="Explore"
        actions={[
          { icon: 'help-circle', label: 'Help' },
          { icon: 'search-outline', label: 'Search' },
        ]}
      />
      <View style={styles.mapArea}>
        <ExploreMap onReady={onReady} points={POINTS} onOpen={openTasks} />
        <MapButton icon="options-outline" label="Filters" style={styles.filters} />
        <MapButton
          icon="locate-outline"
          label="Show my location"
          style={styles.locate}
          onPress={() => map?.locate()}
        />
        <View style={styles.zoom}>
          <Pressable
            style={styles.zoomButton}
            onPress={() => map?.zoomIn()}
            accessibilityRole="button"
            accessibilityLabel="Zoom in"
          >
            <Ionicons name="add" size={24} color={colors.inkSoft} />
          </Pressable>
          <View style={styles.zoomDivider} />
          <Pressable
            style={styles.zoomButton}
            onPress={() => map?.zoomOut()}
            accessibilityRole="button"
            accessibilityLabel="Zoom out"
          >
            <Ionicons name="remove" size={24} color={colors.inkSoft} />
          </Pressable>
        </View>
      </View>

      <BottomSheet visible={sheetOpen} onClose={() => setSheetOpen(false)}>
        {shown.length > 0 && (
          <>
            <Text style={styles.sheetTitle}>
              {places.length === 1 ? `${places[0]} · ` : ''}
              {shown.length} {shown.length === 1 ? 'task' : 'tasks'}
            </Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {nearestFirst(shown, origin).map(({ task, km }) => (
                <View key={task.id} style={styles.sheetRow}>
                  <TaskListItem
                    task={task}
                    km={km}
                    accepted={accepted.includes(task.id)}
                    onPress={() => {
                      setSheetOpen(false);
                      openTask(task.id);
                    }}
                  />
                </View>
              ))}
            </ScrollView>
          </>
        )}
      </BottomSheet>
    </View>
  );
}

function MapButton({
  icon,
  label,
  style,
  onPress,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  style: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  return (
    <Pressable
      style={[styles.mapButton, style]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Ionicons name={icon} size={20} color={colors.ink} />
    </Pressable>
  );
}

const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.15,
  shadowRadius: 3,
  shadowOffset: { width: 0, height: 1 },
  elevation: 3,
} as const;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.screen,
  },
  mapArea: {
    flex: 1,
  },
  mapButton: {
    position: 'absolute',
    top: 10,
    width: 34,
    height: 34,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    ...shadow,
  },
  filters: {
    left: 8,
  },
  locate: {
    right: 10,
  },
  zoom: {
    position: 'absolute',
    right: 10,
    bottom: 16,
    width: 34,
    borderRadius: 4,
    backgroundColor: colors.surface,
    ...shadow,
  },
  zoomButton: {
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomDivider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 6,
    backgroundColor: colors.line,
  },
  sheetRow: {
    marginHorizontal: -20,
    borderBottomWidth: 8,
    borderBottomColor: colors.input,
  },
  sheetTitle: {
    marginBottom: 14,
    fontFamily: fonts.title,
    fontSize: 15,
    color: colors.muted,
  },
});
