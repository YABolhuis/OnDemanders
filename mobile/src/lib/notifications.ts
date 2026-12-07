import Ionicons from '@expo/vector-icons/Ionicons';
import type { User } from '@supabase/supabase-js';

import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { useTasks } from '@/lib/tasks';

export type AppNotification = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  at: number;
};

/** Set in the user's Supabase metadata once the welcome notification has been given. */
type NotificationMetadata = { welcome_notified_at?: string };

function welcomedAt(user: User | null | undefined) {
  return (user?.user_metadata as NotificationMetadata | undefined)?.welcome_notified_at;
}

export function notificationsFor(user: User | null | undefined): AppNotification[] {
  const welcomed = welcomedAt(user);
  if (!welcomed) return [];
  return [
    {
      id: 'welcome',
      icon: 'sparkles',
      title: 'Welcome to OnDemanders',
      body: 'Find tasks nearby on the map, accept them and get paid. Want to get something done yourself? Switch to Client in My Account and post a task.',
      at: Date.parse(welcomed),
    },
  ];
}

export function useNotifications() {
  const { session } = useSession();
  const { readNotifications } = useTasks();
  const notifications = notificationsFor(session?.user);
  const unread = notifications.filter((item) => !readNotifications.includes(item.id));
  return { notifications, unread };
}

let welcoming: Promise<unknown> | null = null;

/**
 * Gives the welcome notification the first time someone enters the app. It is recorded on the
 * account, so it arrives once per person, also for accounts that existed before notifications.
 */
export function welcomeOnce(user: User | null | undefined) {
  if (!user || welcomedAt(user) || welcoming) return;
  const data: NotificationMetadata = { welcome_notified_at: new Date().toISOString() };
  welcoming = supabase.auth
    .updateUser({ data })
    .then(({ error }) => {
      if (error) console.warn('Saving the welcome notification failed', error);
    })
    .finally(() => {
      welcoming = null;
    });
}
