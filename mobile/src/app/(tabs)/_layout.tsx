import { type ComponentProps } from 'react';
import { Tabs, useFocusEffect } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { useNotifications } from '@/lib/notifications';
import { useTasks } from '@/lib/tasks';
import { colors } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

function tabIcon(outline: IconName, filled: IconName, dot = false) {
  return function TabIcon({ focused }: { focused: boolean }) {
    return (
      <View>
        <Ionicons
          name={focused ? filled : outline}
          size={24}
          color={focused ? colors.tabIconActive : colors.tabIcon}
        />
        {dot && <View style={styles.dot} />}
      </View>
    );
  };
}

export default function TabsLayout() {
  const { mode, unreadChats } = useTasks();
  const client = mode === 'client';
  const { unread, refresh } = useNotifications();
  const inboxDot = unread.length > 0 || unreadChats.length > 0;

  // Realtime keeps notifications current; this catches anything missed while on another screen.
  useFocusEffect(refresh);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
        },
        sceneStyle: { backgroundColor: colors.screen },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Available Tasks', tabBarIcon: tabIcon('briefcase-outline', 'briefcase') }}
      />
      <Tabs.Screen
        name="explore"
        options={{ title: 'Explore', tabBarIcon: tabIcon('location-outline', 'location') }}
      />
      {/* The middle tab depends on the account mode chosen on My Account. */}
      <Tabs.Screen
        name="my-tasks"
        options={{
          title: 'My tasks',
          href: client ? null : undefined,
          tabBarIcon: tabIcon('checkmark-circle-outline', 'checkmark-circle'),
        }}
      />
      <Tabs.Screen
        name="post-task"
        options={{
          title: 'Post a task',
          href: client ? undefined : null,
          tabBarIcon: tabIcon('add-circle-outline', 'add-circle'),
        }}
      />
      <Tabs.Screen
        name="inbox"
        options={{
          title: 'Inbox',
          tabBarAccessibilityLabel: inboxDot ? 'Inbox, new' : 'Inbox',
          tabBarIcon: tabIcon('chatbox-outline', 'chatbox', inboxDot),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{ title: 'My Account', tabBarIcon: tabIcon('person-outline', 'person') }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    top: -3,
    right: -5,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.price,
  },
});
