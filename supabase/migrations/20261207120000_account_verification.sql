-- Account verification: server-side email/phone verification state, SMS one-time codes and the
-- app-wide settings row. Everything here is additive and independent of the init schema.
--
-- Mutations only happen through SECURITY DEFINER functions with a fixed search_path; clients can
-- read their own rows and nothing else.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
alter default privileges in schema private revoke execute on functions from public;

-- ---------------------------------------------------------------------------------------------
-- Settings (single row)
-- ---------------------------------------------------------------------------------------------

create table public.app_settings (
  id boolean primary key default true check (id),
  timezone text not null default 'Europe/Amsterdam',
  referral_monthly_earn_limit integer not null default 2 check (referral_monthly_earn_limit >= 0),
  referral_monthly_use_limit integer not null default 2 check (referral_monthly_use_limit >= 0),
  -- A free contact credit only covers contact fees up to this amount.
  referral_credit_max_contact_fee_cents integer not null default 500
    check (referral_credit_max_contact_fee_cents >= 0),
  -- null = credits never expire.
  referral_credit_expiry_days integer check (referral_credit_expiry_days > 0),
  -- A referral code can only be attached to an account this young (and not yet fully verified).
  referral_attach_window_hours integer not null default 24 check (referral_attach_window_hours > 0),
  -- More verified referrals than this for one inviter within 24 hours are held for review.
  referral_review_threshold_per_day integer not null default 5
    check (referral_review_threshold_per_day > 0),
  contact_fee_cents integer not null default 250 check (contact_fee_cents >= 0),
  -- Test mode: the phone-verification Edge Function returns the code instead of sending an SMS.
  -- Must be switched off in production (see docs/referral-system.md).
  sms_test_mode boolean not null default true,
  otp_ttl_seconds integer not null default 600 check (otp_ttl_seconds > 0),
  otp_max_attempts integer not null default 5 check (otp_max_attempts > 0),
  otp_resend_cooldown_seconds integer not null default 60 check (otp_resend_cooldown_seconds >= 0),
  otp_max_per_user_per_hour integer not null default 5 check (otp_max_per_user_per_hour > 0),
  otp_max_per_phone_per_day integer not null default 10 check (otp_max_per_phone_per_day > 0),
  otp_max_per_ip_per_hour integer not null default 20 check (otp_max_per_ip_per_hour > 0),
  updated_at timestamptz not null default now()
);

comment on table public.app_settings is
  'Single-row configuration for verification, referral limits and contact fees. Edit with SQL as an admin.';

insert into public.app_settings default values;

create or replace function private.validate_app_settings()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = new.timezone) then
    raise exception 'Unknown timezone %', new.timezone;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger app_settings_validate
  before insert or update on public.app_settings
  for each row execute function private.validate_app_settings();

alter table public.app_settings enable row level security;
create policy "Signed-in users can read the settings"
  on public.app_settings for select to authenticated using (true);
revoke insert, update, delete, truncate on public.app_settings from anon, authenticated;

create or replace function private.settings()
returns public.app_settings
language sql
stable
security definer
set search_path = ''
as $$
  select * from public.app_settings where id;
$$;

-- Start of the current calendar month in the configured timezone.
create or replace function private.month_start()
returns timestamptz
language sql
stable
security definer
set search_path = ''
as $$
  select (date_trunc('month', now() at time zone s.timezone) at time zone s.timezone)
  from public.app_settings s
  where s.id;
$$;

-- ---------------------------------------------------------------------------------------------
-- Verification state
-- ---------------------------------------------------------------------------------------------

create table public.user_verifications (
  user_id uuid primary key references auth.users (id) on delete cascade,
  phone_e164 text check (phone_e164 ~ '^\+[1-9][0-9]{6,14}$'),
  phone_verified_at timestamptz,
  terms_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((phone_verified_at is null) = (phone_e164 is null))
);

comment on table public.user_verifications is
  'Server-side verification state. Email verification is auth.users.email_confirmed_at.';

-- A verified phone number belongs to one active account. Deleting the account frees it.
create unique index user_verifications_verified_phone_key
  on public.user_verifications (phone_e164)
  where phone_verified_at is not null;

alter table public.user_verifications enable row level security;
create policy "Users can read their own verification"
  on public.user_verifications for select to authenticated
  using ((select auth.uid()) = user_id);
revoke insert, update, delete, truncate on public.user_verifications from anon, authenticated;

create or replace function private.is_fully_verified(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users u
    join public.user_verifications v on v.user_id = u.id
    where u.id = p_user
      and u.email_confirmed_at is not null
      and v.phone_verified_at is not null
  );
$$;

create or replace function public.get_verification_status()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'email', u.email,
    'email_verified', u.email_confirmed_at is not null,
    'phone', v.phone_e164,
    'phone_verified', v.phone_verified_at is not null,
    'terms_accepted', v.terms_accepted_at is not null,
    'fully_verified', u.email_confirmed_at is not null and v.phone_verified_at is not null
  )
  from auth.users u
  left join public.user_verifications v on v.user_id = u.id
  where u.id = auth.uid();
$$;

create or replace function public.accept_terms()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;
  insert into public.user_verifications (user_id, terms_accepted_at)
  values (auth.uid(), now())
  on conflict (user_id) do update
    set terms_accepted_at = coalesce(public.user_verifications.terms_accepted_at, now()),
        updated_at = now();
end;
$$;

-- ---------------------------------------------------------------------------------------------
-- SMS one-time codes (private: never exposed through the API)
-- ---------------------------------------------------------------------------------------------

create table private.phone_otps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  phone_e164 text not null check (phone_e164 ~ '^\+[1-9][0-9]{6,14}$'),
  code_hash text not null,
  ip_hash text,
  attempts integer not null default 0,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  consumed_at timestamptz,
  invalidated_at timestamptz
);

create index phone_otps_user_idx on private.phone_otps (user_id, created_at desc);
create index phone_otps_phone_idx on private.phone_otps (phone_e164, created_at desc);
create index phone_otps_ip_idx on private.phone_otps (ip_hash, created_at desc) where ip_hash is not null;

alter table private.phone_otps enable row level security;
revoke all on private.phone_otps from public, anon, authenticated;

create or replace function private.otp_hash(p_id uuid, p_code text)
returns text
language sql
immutable
set search_path = ''
as $$
  select encode(extensions.digest(p_id::text || ':' || p_code, 'sha256'), 'hex');
$$;

-- Called by the phone-verification Edge Function (service role only). Applies the rate limits and
-- returns the plain code once so the function can send it; only its hash is stored.
create or replace function public.request_phone_otp(p_user uuid, p_phone text, p_ip_hash text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.app_settings := private.settings();
  v_last timestamptz;
  v_id uuid := gen_random_uuid();
  v_code text;
  v_expires timestamptz := now() + make_interval(secs => s.otp_ttl_seconds);
begin
  if p_phone is null or p_phone !~ '^\+[1-9][0-9]{6,14}$' then
    return jsonb_build_object('error', 'invalid_phone');
  end if;
  if not exists (select 1 from auth.users where id = p_user) then
    return jsonb_build_object('error', 'unknown_user');
  end if;

  perform pg_advisory_xact_lock(hashtextextended('otp-user:' || p_user::text, 0));
  perform pg_advisory_xact_lock(hashtextextended('otp-phone:' || p_phone, 0));

  if exists (
    select 1 from public.user_verifications
    where user_id = p_user and phone_e164 = p_phone and phone_verified_at is not null
  ) then
    return jsonb_build_object('error', 'already_verified');
  end if;
  if exists (
    select 1 from public.user_verifications
    where phone_e164 = p_phone and phone_verified_at is not null and user_id <> p_user
  ) then
    return jsonb_build_object('error', 'phone_in_use');
  end if;

  select max(created_at) into v_last from private.phone_otps where user_id = p_user;
  if v_last > now() - make_interval(secs => s.otp_resend_cooldown_seconds) then
    return jsonb_build_object(
      'error', 'resend_cooldown',
      'retry_after',
      ceil(extract(epoch from v_last + make_interval(secs => s.otp_resend_cooldown_seconds) - now()))::int
    );
  end if;
  if (select count(*) from private.phone_otps
      where user_id = p_user and created_at > now() - interval '1 hour') >= s.otp_max_per_user_per_hour
    or (select count(*) from private.phone_otps
      where phone_e164 = p_phone and created_at > now() - interval '1 day') >= s.otp_max_per_phone_per_day
    or (p_ip_hash is not null and (select count(*) from private.phone_otps
      where ip_hash = p_ip_hash and created_at > now() - interval '1 hour') >= s.otp_max_per_ip_per_hour)
  then
    return jsonb_build_object('error', 'too_many_requests');
  end if;

  update private.phone_otps
  set invalidated_at = now()
  where user_id = p_user and consumed_at is null and invalidated_at is null;

  v_code := lpad(((('x' || encode(extensions.gen_random_bytes(4), 'hex'))::bit(32)::bigint) % 1000000)::text, 6, '0');

  insert into private.phone_otps (id, user_id, phone_e164, code_hash, ip_hash, expires_at)
  values (v_id, p_user, p_phone, private.otp_hash(v_id, v_code), p_ip_hash, v_expires);

  return jsonb_build_object(
    'otp_id', v_id,
    'code', v_code,
    'expires_at', v_expires,
    'cooldown_seconds', s.otp_resend_cooldown_seconds,
    'test_mode', s.sms_test_mode
  );
end;
$$;

-- Used by the Edge Function when the SMS provider rejects a message, so the failed send does not
-- leave a usable code behind.
create or replace function public.invalidate_phone_otp(p_otp_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update private.phone_otps set invalidated_at = now()
  where id = p_otp_id and consumed_at is null and invalidated_at is null;
$$;

create or replace function public.verify_phone_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.app_settings := private.settings();
  v_user uuid := auth.uid();
  o private.phone_otps;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  select * into o
  from private.phone_otps
  where user_id = v_user and consumed_at is null and invalidated_at is null
  order by created_at desc
  limit 1
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'no_code');
  end if;
  if o.expires_at <= now() then
    return jsonb_build_object('ok', false, 'error', 'code_expired');
  end if;
  if o.attempts >= s.otp_max_attempts then
    return jsonb_build_object('ok', false, 'error', 'too_many_attempts');
  end if;

  if p_code is null or private.otp_hash(o.id, btrim(p_code)) <> o.code_hash then
    update private.phone_otps set attempts = attempts + 1 where id = o.id;
    return jsonb_build_object(
      'ok', false,
      'error', case when o.attempts + 1 >= s.otp_max_attempts then 'too_many_attempts' else 'invalid_code' end,
      'attempts_left', greatest(s.otp_max_attempts - o.attempts - 1, 0)
    );
  end if;

  update private.phone_otps set consumed_at = now() where id = o.id;

  begin
    insert into public.user_verifications (user_id, phone_e164, phone_verified_at)
    values (v_user, o.phone_e164, now())
    on conflict (user_id) do update
      set phone_e164 = excluded.phone_e164,
          phone_verified_at = excluded.phone_verified_at,
          updated_at = now();
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'phone_in_use');
  end;

  return jsonb_build_object('ok', true, 'phone', o.phone_e164);
end;
$$;

-- ---------------------------------------------------------------------------------------------
-- Privileges
-- ---------------------------------------------------------------------------------------------

revoke all on all functions in schema private from public, anon, authenticated;

revoke execute on function public.get_verification_status() from public, anon;
revoke execute on function public.accept_terms() from public, anon;
revoke execute on function public.verify_phone_code(text) from public, anon;
grant execute on function public.get_verification_status() to authenticated;
grant execute on function public.accept_terms() to authenticated;
grant execute on function public.verify_phone_code(text) to authenticated;

revoke execute on function public.request_phone_otp(uuid, text, text) from public, anon, authenticated;
revoke execute on function public.invalidate_phone_otp(uuid) from public, anon, authenticated;
grant execute on function public.request_phone_otp(uuid, text, text) to service_role;
grant execute on function public.invalidate_phone_otp(uuid) to service_role;

alter publication supabase_realtime add table public.user_verifications;
