-- Referral programme: every account gets a permanent referral code. When a new account that signed
-- up with someone's code verifies both its email address and phone number, the inviter earns one
-- free contact credit (within the monthly limit). Everything is decided in the database.

-- ---------------------------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------------------------

create table public.referral_codes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  referral_code text not null unique check (referral_code ~ '^[A-Z]{3}[0-9]{3}$'),
  created_at timestamptz not null default now()
);

create table public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_user_id uuid not null references auth.users (id) on delete cascade,
  referred_user_id uuid not null unique references auth.users (id) on delete cascade,
  referral_code text not null,
  status text not null default 'pending'
    check (status in ('pending', 'rewarded', 'limit_reached', 'review', 'rejected')),
  -- Why the referral has its status, e.g. waiting_for_referrer_verification or same_device.
  status_reason text,
  source text not null check (source in ('signup', 'app')),
  device_id text check (char_length(device_id) <= 200),
  created_at timestamptz not null default now(),
  verified_at timestamptz,
  rewarded_at timestamptz,
  check (referrer_user_id <> referred_user_id)
);

create index referrals_referrer_idx on public.referrals (referrer_user_id, created_at desc);

create table public.referral_rewards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Kept when the referred account is deleted later: the credit was earned.
  referral_id uuid unique references public.referrals (id) on delete set null,
  reward_type text not null default 'free_contact_credit' check (reward_type = 'free_contact_credit'),
  status text not null default 'available' check (status in ('available', 'used', 'expired')),
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  used_at timestamptz,
  used_for_task_id text,
  check ((status = 'used') = (used_at is not null))
);

create index referral_rewards_user_idx on public.referral_rewards (user_id, status, created_at);
create index referral_rewards_used_idx on public.referral_rewards (user_id, used_at) where used_at is not null;

-- Phone numbers (hashed) that already produced a referral outcome. Survives account deletion so a
-- deleted and re-created account with the same phone does not earn its inviter another credit.
create table private.referred_phones (
  phone_hash text primary key,
  referral_id uuid,
  created_at timestamptz not null default now()
);

alter table private.referred_phones enable row level security;
revoke all on private.referred_phones from public, anon, authenticated;

alter table public.referral_codes enable row level security;
alter table public.referrals enable row level security;
alter table public.referral_rewards enable row level security;

create policy "Users can read their own referral code"
  on public.referral_codes for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can read referrals they made or received"
  on public.referrals for select to authenticated
  using ((select auth.uid()) in (referrer_user_id, referred_user_id));
create policy "Users can read their own rewards"
  on public.referral_rewards for select to authenticated
  using ((select auth.uid()) = user_id);

revoke insert, update, delete, truncate on public.referral_codes, public.referrals, public.referral_rewards
  from anon, authenticated;

-- ---------------------------------------------------------------------------------------------
-- Referral codes
-- ---------------------------------------------------------------------------------------------

create or replace function private.ensure_referral_code(p_user uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  -- No I or O, so codes can't be confused with 1 and 0.
  letters constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  b bytea;
  v_code text;
begin
  select referral_code into v_code from public.referral_codes where user_id = p_user;
  if found then
    return v_code;
  end if;
  loop
    b := extensions.gen_random_bytes(5);
    v_code := substr(letters, 1 + get_byte(b, 0) % 24, 1)
      || substr(letters, 1 + get_byte(b, 1) % 24, 1)
      || substr(letters, 1 + get_byte(b, 2) % 24, 1)
      || lpad(((get_byte(b, 3) * 256 + get_byte(b, 4)) % 1000)::text, 3, '0');
    begin
      insert into public.referral_codes (user_id, referral_code) values (p_user, v_code);
      return v_code;
    exception when unique_violation then
      select referral_code into v_code from public.referral_codes where user_id = p_user;
      if found then
        return v_code;
      end if;
    end;
  end loop;
end;
$$;

create or replace function private.normalize_referral_code(p_code text)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')), '');
$$;

-- Lets the app and the invite page tell people about a mistyped code before they sign up. Only
-- answers whether the code exists.
create or replace function public.check_referral_code(p_code text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.referral_codes
    where referral_code = private.normalize_referral_code(p_code)
  );
$$;

-- ---------------------------------------------------------------------------------------------
-- Attaching a code to a new account
-- ---------------------------------------------------------------------------------------------

create or replace function private.attach_referral(
  p_user uuid, p_code text, p_source text, p_device_id text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.app_settings := private.settings();
  v_code text := private.normalize_referral_code(p_code);
  v_referrer uuid;
  v_created timestamptz;
begin
  if v_code is null then
    return 'no_code';
  end if;
  select user_id into v_referrer from public.referral_codes where referral_code = v_code;
  if not found then
    return 'invalid_code';
  end if;
  if v_referrer = p_user then
    return 'self_referral';
  end if;
  if exists (select 1 from public.referrals where referred_user_id = p_user) then
    return 'already_attached';
  end if;
  select created_at into v_created from auth.users where id = p_user;
  if v_created is null then
    return 'unknown_user';
  end if;
  if v_created < now() - make_interval(hours => s.referral_attach_window_hours)
    or exists (select 1 from public.user_verifications where user_id = p_user and phone_verified_at is not null)
  then
    return 'existing_account';
  end if;

  insert into public.referrals (referrer_user_id, referred_user_id, referral_code, source, device_id)
  values (v_referrer, p_user, v_code, p_source, left(nullif(btrim(p_device_id), ''), 200))
  on conflict (referred_user_id) do nothing;
  if not found then
    return 'already_attached';
  end if;
  return 'attached';
end;
$$;

-- For accounts that could not pass a code at sign-up (Google sign-in, a link opened afterwards).
-- Returns attached, already_attached, invalid_code, self_referral, existing_account or no_code.
create or replace function public.attach_referral_code(p_code text, p_device_id text default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;
  return private.attach_referral(auth.uid(), p_code, 'app', p_device_id);
end;
$$;

-- ---------------------------------------------------------------------------------------------
-- Rewards
-- ---------------------------------------------------------------------------------------------

create or replace function private.expire_credits(p_user uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.referral_rewards
  set status = 'expired'
  where user_id = p_user and status = 'available' and expires_at <= now();
$$;

-- Grants the reward for a referral whose checks have passed. The caller holds the inviter's lock.
create or replace function private.grant_referral_reward(p_referral uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.app_settings := private.settings();
  r public.referrals;
  v_phone text;
  v_earned integer;
begin
  select * into r from public.referrals where id = p_referral for update;
  if r.status in ('rewarded', 'limit_reached', 'rejected') then
    return r.status;
  end if;

  select phone_e164 into v_phone from public.user_verifications where user_id = r.referred_user_id;
  insert into private.referred_phones (phone_hash, referral_id)
  values (encode(extensions.digest(v_phone, 'sha256'), 'hex'), r.id)
  on conflict (phone_hash) do nothing;
  if not found then
    update public.referrals
    set status = 'rejected', status_reason = 'phone_already_referred'
    where id = r.id;
    return 'rejected';
  end if;

  select count(*) into v_earned
  from public.referral_rewards
  where user_id = r.referrer_user_id and created_at >= private.month_start();

  if v_earned >= s.referral_monthly_earn_limit then
    update public.referrals
    set status = 'limit_reached', status_reason = 'monthly_earn_limit'
    where id = r.id;
    return 'limit_reached';
  end if;

  insert into public.referral_rewards (user_id, referral_id, expires_at)
  values (
    r.referrer_user_id, r.id,
    case when s.referral_credit_expiry_days is not null
      then now() + make_interval(days => s.referral_credit_expiry_days) end
  );
  update public.referrals
  set status = 'rewarded', status_reason = null, rewarded_at = now()
  where id = r.id;
  insert into public.notifications (user_id, kind, title, body)
  values (
    r.referrer_user_id, 'referral_reward', 'You''ve earned a free contact credit!',
    'Your friend has successfully joined and verified their OnDemanders account. You can now respond to an eligible task without paying the usual contact fee.'
  );
  return 'rewarded';
end;
$$;

-- Runs whenever the referred user's verification changes. Safe to call repeatedly and
-- concurrently: the referral row lock, the inviter's advisory lock and the unique referral_id on
-- rewards make sure a referral is decided once.
create or replace function private.process_referral(p_referred uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.app_settings := private.settings();
  r public.referrals;
begin
  select * into r from public.referrals where referred_user_id = p_referred;
  if not found then
    return 'none';
  end if;
  if r.status <> 'pending' or not private.is_fully_verified(p_referred) then
    return r.status;
  end if;

  perform pg_advisory_xact_lock(hashtextextended('referrer:' || r.referrer_user_id::text, 0));
  select * into r from public.referrals where id = r.id for update;
  if r.status <> 'pending' then
    return r.status;
  end if;

  update public.referrals set verified_at = coalesce(verified_at, now()) where id = r.id;

  -- The inviter has to be verified to earn; the referral waits until they are.
  if not private.is_fully_verified(r.referrer_user_id) then
    update public.referrals set status_reason = 'waiting_for_referrer_verification' where id = r.id;
    return 'pending';
  end if;

  -- Suspicious patterns are held for a person to review instead of rewarded automatically.
  if r.device_id is not null and exists (
    select 1 from public.referrals
    where referrer_user_id = r.referrer_user_id and device_id = r.device_id and id <> r.id
  ) then
    update public.referrals set status = 'review', status_reason = 'same_device' where id = r.id;
    return 'review';
  end if;
  if (
    select count(*) from public.referrals
    where referrer_user_id = r.referrer_user_id and id <> r.id and verified_at > now() - interval '1 day'
  ) >= s.referral_review_threshold_per_day then
    update public.referrals set status = 'review', status_reason = 'many_referrals_per_day' where id = r.id;
    return 'review';
  end if;

  return private.grant_referral_reward(r.id);
end;
$$;

create or replace function private.handle_verification_change(p_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_referred uuid;
begin
  perform private.process_referral(p_user);
  -- The user may be an inviter whose referrals were waiting for them to verify.
  for v_referred in
    select referred_user_id from public.referrals
    where referrer_user_id = p_user and status = 'pending'
    order by created_at
  loop
    perform private.process_referral(v_referred);
  end loop;
end;
$$;

-- Admins decide on referrals held for review (service role only).
create or replace function public.review_referral(p_referral uuid, p_approve boolean)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.referrals;
begin
  select * into r from public.referrals where id = p_referral;
  if not found or r.status <> 'review' then
    return coalesce(r.status, 'none');
  end if;
  perform pg_advisory_xact_lock(hashtextextended('referrer:' || r.referrer_user_id::text, 0));
  if not p_approve then
    update public.referrals set status = 'rejected', status_reason = 'rejected_after_review'
    where id = r.id and status = 'review';
    return 'rejected';
  end if;
  return private.grant_referral_reward(r.id);
end;
$$;

create or replace function public.get_referral_dashboard()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.app_settings := private.settings();
  v_user uuid := auth.uid();
  v_month timestamptz := private.month_start();
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;
  perform private.expire_credits(v_user);
  return jsonb_build_object(
    'referral_code', private.ensure_referral_code(v_user),
    'successful_referrals',
      (select count(*) from public.referrals where referrer_user_id = v_user and status in ('rewarded', 'limit_reached')),
    'pending_referrals',
      (select count(*) from public.referrals where referrer_user_id = v_user and status in ('pending', 'review')),
    'available_credits',
      (select count(*) from public.referral_rewards where user_id = v_user and status = 'available'),
    'earned_this_month',
      (select count(*) from public.referral_rewards where user_id = v_user and created_at >= v_month),
    'used_this_month',
      (select count(*) from public.referral_rewards where user_id = v_user and used_at >= v_month),
    'monthly_earn_limit', s.referral_monthly_earn_limit,
    'monthly_use_limit', s.referral_monthly_use_limit,
    'max_contact_fee_cents', s.referral_credit_max_contact_fee_cents,
    'credit_expiry_days', s.referral_credit_expiry_days,
    'fully_verified', private.is_fully_verified(v_user)
  );
end;
$$;

-- ---------------------------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------------------------

-- New accounts: verification row, referral code, intro notifications and the referral code they
-- signed up with. Failures are logged instead of raised so they never block a sign-up.
create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    insert into public.user_verifications (user_id, terms_accepted_at)
    values (
      new.id,
      case when new.raw_user_meta_data ->> 'terms_accepted' = 'true' then now() end
    )
    on conflict (user_id) do nothing;
    perform private.ensure_referral_code(new.id);
    perform private.create_intro_notifications(new.id, now());
    if new.raw_user_meta_data ? 'referral_code' then
      perform private.attach_referral(
        new.id, new.raw_user_meta_data ->> 'referral_code', 'signup',
        new.raw_user_meta_data ->> 'device_id'
      );
    end if;
  exception when others then
    raise warning 'handle_new_auth_user failed for %: %', new.id, sqlerrm;
  end;
  return new;
end;
$$;

create or replace function private.handle_email_confirmed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform private.handle_verification_change(new.id);
  exception when others then
    raise warning 'handle_email_confirmed failed for %: %', new.id, sqlerrm;
  end;
  return new;
end;
$$;

create or replace function private.handle_phone_verified()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform private.handle_verification_change(new.user_id);
  exception when others then
    raise warning 'handle_phone_verified failed for %: %', new.user_id, sqlerrm;
  end;
  return new;
end;
$$;

create trigger on_auth_user_created_referrals
  after insert on auth.users
  for each row execute function private.handle_new_auth_user();

create trigger on_auth_user_email_confirmed_referrals
  after update of email_confirmed_at on auth.users
  for each row
  when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function private.handle_email_confirmed();

create trigger on_phone_verified_referrals
  after insert or update of phone_verified_at on public.user_verifications
  for each row
  when (new.phone_verified_at is not null)
  execute function private.handle_phone_verified();

-- ---------------------------------------------------------------------------------------------
-- Backfill existing accounts: referral code and the intro notifications (the welcome one keeps
-- the time the app first gave it).
-- ---------------------------------------------------------------------------------------------

do $$
declare
  u record;
begin
  for u in select id, raw_user_meta_data, created_at from auth.users loop
    perform private.ensure_referral_code(u.id);
    perform private.create_intro_notifications(
      u.id,
      coalesce((u.raw_user_meta_data ->> 'welcome_notified_at')::timestamptz, now())
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------------------------
-- Privileges and realtime
-- ---------------------------------------------------------------------------------------------

revoke all on all functions in schema private from public, anon, authenticated;

revoke execute on function public.check_referral_code(text) from public;
grant execute on function public.check_referral_code(text) to anon, authenticated;
revoke execute on function public.attach_referral_code(text, text) from public, anon;
grant execute on function public.attach_referral_code(text, text) to authenticated;
revoke execute on function public.get_referral_dashboard() from public, anon;
grant execute on function public.get_referral_dashboard() to authenticated;
revoke execute on function public.review_referral(uuid, boolean) from public, anon, authenticated;
grant execute on function public.review_referral(uuid, boolean) to service_role;

alter publication supabase_realtime add table public.referrals, public.referral_rewards;
