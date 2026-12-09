import Ionicons from '@expo/vector-icons/Ionicons';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AppState } from 'react-native';

import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';

type Kind = 'welcome' | 'invite' | 'referral_reward';

export type AppNotification = {
  id: string;
  kind: Kind;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  at: number;
  read: boolean;
  /** What the button does; no button without one. */
  action: 'share_and_earn' | null;
  actionLabel: string | null;
};

type Row = {
  id: string;
  kind: Kind;
  title: string;
  body: string;
  action: AppNotification['action'];
  action_label: string | null;
  created_at: string;
  read_at: string | null;
};

const icons: Record<Kind, AppNotification['icon']> = {
  welcome: 'sparkles',
  invite: 'gift',
  referral_reward: 'ribbon',
};

type NotificationsState = {
  notifications: AppNotification[];
  unread: AppNotification[];
  markRead: (ids: string[]) => void;
  refresh: () => void;
};

async function fetchNotifications() {
  const { data, error } = await supabase
    .from('notifications')
    .select('id, kind, title, body, action, action_label, created_at, read_at')
    .order('created_at', { ascending: false });
  if (error) {
    console.warn('Loading notifications failed', error);
    return null;
  }
  return data as Row[];
}

const NotificationsContext = createContext<NotificationsState>({
  notifications: [],
  unread: [],
  markRead: () => {},
  refresh: () => {},
});

/**
 * The account's notifications. The database creates them (welcome and invite at sign-up, a
 * message for every referral reward) and pushes changes over Realtime.
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const userId = session?.user.id;
  // Keyed by account, so another account never sees the previous one's notifications.
  const [loaded, setLoaded] = useState<{ userId: string; rows: Row[] } | null>(null);
  const rows = useMemo(
    () => (loaded && loaded.userId === userId ? loaded.rows : []),
    [loaded, userId],
  );

  const refresh = useCallback(() => {
    if (!userId) return;
    fetchNotifications().then((rows) => rows && setLoaded({ userId, rows }));
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    refresh();
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        () => refresh(),
      )
      .subscribe();
    const foreground = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      supabase.removeChannel(channel);
      foreground.remove();
    };
  }, [userId, refresh]);

  const markRead = useCallback((ids: string[]) => {
    if (!ids.length) return;
    const now = new Date().toISOString();
    setLoaded((current) =>
      current && {
        ...current,
        rows: current.rows.map((row) =>
          ids.includes(row.id) && !row.read_at ? { ...row, read_at: now } : row,
        ),
      },
    );
    supabase.rpc('mark_notifications_read', { p_ids: ids }).then(({ error }) => {
      if (error) console.warn('Marking notifications read failed', error);
    });
  }, []);

  const value = useMemo(() => {
    const notifications = rows.map(
      (row): AppNotification => ({
        id: row.id,
        kind: row.kind,
        icon: icons[row.kind] ?? 'notifications',
        title: row.title,
        body: row.body,
        at: Date.parse(row.created_at),
        read: !!row.read_at,
        action: row.action,
        actionLabel: row.action_label,
      }),
    );
    return {
      notifications,
      unread: notifications.filter((item) => !item.read),
      markRead,
      refresh,
    };
  }, [rows, markRead, refresh]);

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  return useContext(NotificationsContext);
}
