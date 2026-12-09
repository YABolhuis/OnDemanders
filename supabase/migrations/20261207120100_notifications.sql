-- In-app notifications, created by the database (welcome, referral invite, referral rewards).

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('welcome', 'invite', 'referral_reward')),
  title text not null,
  body text not null,
  -- What the notification's button does in the app; null = no button.
  action text check (action in ('share_and_earn')),
  action_label text,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index notifications_user_idx on public.notifications (user_id, created_at desc);
-- The welcome and invite notifications are created once per account.
create unique index notifications_once_key
  on public.notifications (user_id, kind)
  where kind in ('welcome', 'invite');

alter table public.notifications enable row level security;
create policy "Users can read their own notifications"
  on public.notifications for select to authenticated
  using ((select auth.uid()) = user_id);
revoke insert, update, delete, truncate on public.notifications from anon, authenticated;

create or replace function private.create_intro_notifications(p_user uuid, p_at timestamptz)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.notifications (user_id, kind, title, body, action, action_label, created_at)
  values
    (
      p_user, 'welcome', 'Welcome to OnDemanders',
      'Find tasks nearby on the map, accept them and get paid. Want to get something done yourself? Switch to Client in My Account and post a task.',
      null, null, p_at
    ),
    (
      p_user, 'invite', 'Invite a friend, unlock a task for free!',
      E'Invite a friend to OnDemanders. Once they sign up and verify their account, you''ll receive one free contact credit.\n\nUse your credit to respond to a task without paying the usual contact fee.\n\nEarn up to two free contact credits every month.',
      'share_and_earn', 'Share & Earn', p_at + interval '1 second'
    )
  on conflict (user_id, kind) where kind in ('welcome', 'invite') do nothing;
$$;

create or replace function public.mark_notifications_read(p_ids uuid[])
returns void
language sql
security definer
set search_path = ''
as $$
  update public.notifications
  set read_at = now()
  where user_id = auth.uid() and id = any (p_ids) and read_at is null;
$$;

revoke all on all functions in schema private from public, anon, authenticated;
revoke execute on function public.mark_notifications_read(uuid[]) from public, anon;
grant execute on function public.mark_notifications_read(uuid[]) to authenticated;

alter publication supabase_realtime add table public.notifications;
