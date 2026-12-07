import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { type ComponentProps, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BottomSheet } from '@/components/BottomSheet';
import { TaskCard } from '@/components/TaskCard';
import { TaskListItem } from '@/components/TaskListItem';
import type { ListedTask } from '@/lib/nearby';
import { useTasks } from '@/lib/tasks';
import { colors, fonts } from '@/theme';

type MenuAction = {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  run: (item: ListedTask) => void;
};

/**
 * Full-width task rows. Tapping one opens its details with Accept; the three dots open a menu.
 * `bottomInset` keeps the last rows reachable above the keyboard.
 */
export function TaskList({
  items,
  fromHome,
  bottomInset = 0,
}: {
  items: ListedTask[];
  fromHome: boolean;
  bottomInset?: number;
}) {
  const { accepted, accept } = useTasks();
  const [details, setDetails] = useState<ListedTask | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [menuItem, setMenuItem] = useState<ListedTask | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const openDetails = (item: ListedTask) => {
    setDetails(item);
    setDetailsOpen(true);
  };

  const menuActions: MenuAction[] = [
    { icon: 'document-text-outline', label: 'View details', run: openDetails },
    {
      icon: 'map-outline',
      label: 'Show on map',
      run: ({ task }) => router.navigate({ pathname: '/explore', params: { task: task.id } }),
    },
  ];

  return (
    <>
      <FlatList
        data={items}
        keyExtractor={({ task }) => task.id}
        style={styles.list}
        contentContainerStyle={[styles.content, { paddingBottom: 8 + bottomInset }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ItemSeparatorComponent={Gap}
        renderItem={({ item }) => (
          <TaskListItem
            task={item.task}
            km={item.km}
            accepted={accepted.includes(item.task.id)}
            onPress={() => openDetails(item)}
            onMenu={() => {
              setMenuItem(item);
              setMenuOpen(true);
            }}
          />
        )}
      />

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
                distanceFrom={fromHome ? 'home' : undefined}
              />
            </ScrollView>
          </>
        )}
      </BottomSheet>

      <BottomSheet visible={menuOpen} onClose={() => setMenuOpen(false)} fit>
        {menuItem && (
          <>
            <Text style={styles.sheetTitle} numberOfLines={1}>
              {menuItem.task.title}
            </Text>
            {menuActions.map((action) => (
              <Pressable
                key={action.label}
                accessibilityRole="button"
                onPress={() => {
                  setMenuOpen(false);
                  action.run(menuItem);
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
    </>
  );
}

function Gap() {
  return <View style={styles.gap} />;
}

const styles = StyleSheet.create({
  list: {
    backgroundColor: colors.input,
  },
  content: {
    paddingTop: 8,
  },
  gap: {
    height: 8,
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
  pressed: {
    opacity: 0.8,
  },
});
