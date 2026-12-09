import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { EmptyState } from '@/components/EmptyState';
import { ChatBubbles } from '@/components/Illustrations';
import { TopTabs } from '@/components/TopTabs';
import { useNotifications } from '@/lib/notifications';
import { shareInvite, useReferralDashboard } from '@/lib/referral';
import { type Task, taskById, useTasks } from '@/lib/tasks';
import { colors, fonts } from '@/theme';

type Tab = 'messages' | 'notifications';

function time(at: number) {
  return new Date(at).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
}

/** The time for today, otherwise the date. */
function when(at: number) {
  const date = new Date(at);
  return date.toDateString() === new Date().toDateString()
    ? time(at)
    : date.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
}

export default function InboxScreen() {
  const { accepted, messages, unreadChats } = useTasks();
  const { notifications, unread, markRead } = useNotifications();
  const [tab, setTab] = useState<Tab>(() =>
    unread.length && !unreadChats.length ? 'notifications' : 'messages',
  );
  const { dashboard } = useReferralDashboard();
  const unreadKey = unread.map((item) => item.id).join(',');
  // Read as soon as they are on screen, so the Inbox dot goes away, but highlighted until the
  // person leaves the tab.
  const [viewed, setViewed] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (tab !== 'notifications' || !unreadKey) return;
      const ids = unreadKey.split(',');
      setViewed((current) => [...new Set([...current, ...ids])]);
      markRead(ids);
    }, [tab, unreadKey, markRead]),
  );
  useFocusEffect(useCallback(() => () => setViewed([]), []));
  const chats = accepted
    .map(taskById)
    .filter((task): task is Task => !!task)
    .map((task) => ({ task, last: messages[task.id]?.at(-1) }))
    .sort((a, b) => (b.last?.at ?? 0) - (a.last?.at ?? 0));

  return (
    <View style={styles.screen}>
      <AppHeader title="Inbox" />
      <TopTabs
        tabs={[
          { key: 'messages', label: 'Messages', badge: unreadChats.length },
          { key: 'notifications', label: 'Notifications', badge: unread.length },
        ]}
        active={tab}
        onChange={(next) => {
          setViewed([]);
          setTab(next);
        }}
      />
      {tab === 'messages' ? (
        chats.length ? (
          <FlatList
            data={chats}
            keyExtractor={({ task }) => task.id}
            renderItem={({ item: { task, last } }) => {
              const isUnread = unreadChats.includes(task.id);
              return (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push({ pathname: '/chat/[id]', params: { id: task.id } })}
                  style={({ pressed }) => [
                    styles.row,
                    isUnread && styles.unread,
                    pressed && styles.pressed,
                  ]}
                  >
                  <View style={styles.avatar}>
                    <Text style={styles.avatarLetter}>{task.client.charAt(0)}</Text>
                  </View>
                  <View style={styles.rowText}>
                    <View style={styles.rowTop}>
                      <Text style={styles.name} numberOfLines={1}>
                        {task.client}
                      </Text>
                      {last && <Text style={styles.time}>{time(last.at)}</Text>}
                    </View>
                    <Text style={styles.task} numberOfLines={1}>
                      {task.title}
                    </Text>
                    {last && (
                      <Text
                        style={[styles.preview, isUnread && styles.previewUnread]}
                        numberOfLines={1}
                      >
                        {last.from === 'me' ? 'You: ' : ''}
                        {last.text}
                      </Text>
                    )}
                  </View>
                  {isUnread && <View style={styles.dot} accessibilityLabel="Unread" />}
                </Pressable>
              );
            }}
          />
        ) : (
          <EmptyState
            illustration={<ChatBubbles />}
            title="No messages yet"
            subtitle="Chat messages will show up here"
          />
        )
      ) : notifications.length ? (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const isUnread = !item.read || viewed.includes(item.id);
            const referral = item.kind === 'invite' || item.kind === 'referral_reward';
            // The action is a sibling of the card's pressable: buttons can't be nested on the web.
            return (
              <View style={[styles.notificationCard, isUnread && styles.unread]}>
                <Pressable
                  accessibilityRole={referral ? 'button' : undefined}
                  disabled={!referral}
                  onPress={() => router.push('/referrals')}
                  style={({ pressed }) => [
                    styles.row,
                    styles.notification,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.notificationIcon}>
                    <Ionicons name={item.icon} size={22} color={colors.primaryText} />
                  </View>
                  <View style={styles.rowText}>
                    <View style={styles.rowTop}>
                      <Text style={styles.name} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={styles.time}>{when(item.at)}</Text>
                    </View>
                    <Text style={styles.body}>{item.body}</Text>
                  </View>
                  {isUnread && <View style={styles.dot} accessibilityLabel="Unread" />}
                </Pressable>
                {item.action === 'share_and_earn' && (
                  <View style={styles.actionRow}>
                    <Pressable
                      accessibilityRole="button"
                      disabled={!dashboard}
                      onPress={() => dashboard && shareInvite(dashboard.referral_code)}
                      style={({ pressed }) => [styles.action, pressed && styles.pressed]}
                    >
                      <Ionicons name="share-social" size={16} color={colors.primaryText} />
                      <Text style={styles.actionText}>{item.actionLabel ?? 'Share & Earn'}</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            );
          }}
        />
      ) : (
        <EmptyState
          illustration={<Ionicons name="notifications-outline" size={52} color={colors.inkSoft} />}
          title="No notifications yet"
          subtitle="Notifications will show up here"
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  pressed: {
    opacity: 0.8,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  avatarLetter: {
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    color: colors.primaryText,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.ink,
  },
  time: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.muted,
  },
  task: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.primary,
  },
  notificationCard: {
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  notification: {
    alignItems: 'flex-start',
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
  },
  actionRow: {
    marginTop: -4,
    paddingLeft: 72,
    paddingBottom: 14,
  },
  unread: {
    backgroundColor: colors.primarySoft,
  },
  notificationIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.header,
  },
  body: {
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkSoft,
  },
  dot: {
    width: 10,
    height: 10,
    marginTop: 6,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  action: {
    alignSelf: 'flex-start',
    height: 36,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 6,
    backgroundColor: colors.price,
  },
  actionText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.primaryText,
  },
  preview: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.inkSoft,
  },
  previewUnread: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
  },
});
