-- Database tests for verification, referrals and contact unlocks.
--
-- Run as the postgres role (SQL editor, psql or the Supabase MCP execute_sql). Everything happens in
-- one transaction that is rolled back at the end, so the test users (*@ondemanders.test) and their
-- rows never persist. Any failed expectation raises and aborts the run; success ends with
-- 'ALL REFERRAL TESTS PASSED'.

begin;

create function pg_temp.expect(ok boolean, what text) returns void language plpgsql as $$
begin
  if ok is not true then
    raise exception 'FAILED: %', what;
  end if;
end;
$$;

create function pg_temp.new_user(
  p_email text, p_confirmed boolean, p_meta jsonb default '{}', p_created timestamptz default now()
) returns uuid language plpgsql as $$
declare
  v_id uuid := gen_random_uuid();
begin
  insert into auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  ) values (
    v_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', p_email,
    extensions.crypt('test-password', extensions.gen_salt('bf')),
    case when p_confirmed then p_created end,
    '{"provider":"email","providers":["email"]}', p_meta, p_created, p_created
  );
  return v_id;
end;
$$;

-- Acts as the user for auth.uid() in the RPCs below.
create function pg_temp.login(p_user uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, true),
         set_config('request.jwt.claim.sub', p_user::text, true);
$$;

-- Requests and enters an SMS code for the user, like the Edge Function and the app do.
create function pg_temp.verify_phone(p_user uuid, p_phone text) returns jsonb language plpgsql as $$
declare
  v_otp jsonb;
begin
  delete from private.phone_otps where user_id = p_user;
  v_otp := public.request_phone_otp(p_user, p_phone, null);
  if v_otp ? 'error' then
    return v_otp;
  end if;
  perform pg_temp.login(p_user);
  return public.verify_phone_code(v_otp ->> 'code');
end;
$$;

create function pg_temp.code_of(p_user uuid) returns text language sql as $$
  select referral_code from public.referral_codes where user_id = p_user;
$$;

create function pg_temp.credits(p_user uuid, p_status text default 'available') returns bigint language sql as $$
  select count(*) from public.referral_rewards where user_id = p_user and status = p_status;
$$;

create function pg_temp.status_of(p_referred uuid) returns text language sql as $$
  select status from public.referrals where referred_user_id = p_referred;
$$;

create function pg_temp.error_of(p_sql text) returns text language plpgsql as $$
begin
  execute p_sql;
  return null;
exception when others then
  return sqlerrm;
end;
$$;

-- Fixed limits for the test, whatever the live settings are.
update public.app_settings set
  referral_monthly_earn_limit = 2, referral_monthly_use_limit = 2,
  referral_credit_max_contact_fee_cents = 500, referral_credit_expiry_days = null,
  referral_attach_window_hours = 24, referral_review_threshold_per_day = 5,
  otp_ttl_seconds = 600, otp_max_attempts = 5, otp_resend_cooldown_seconds = 60,
  timezone = 'Europe/Amsterdam';

do $$
declare
  inviter uuid;
  invitee uuid;
  other uuid;
  v jsonb;
  r text;
  otp jsonb;
begin
  -- New accounts get a code, a verification row and the two intro notifications.
  inviter := pg_temp.new_user('inviter@ondemanders.test', true, '{"terms_accepted": true}');
  perform pg_temp.expect(pg_temp.code_of(inviter) ~ '^[A-Z]{3}[0-9]{3}$', 'referral code generated');
  perform pg_temp.expect(
    (select terms_accepted_at is not null from public.user_verifications where user_id = inviter),
    'terms accepted at sign-up recorded');
  perform pg_temp.expect(
    (select array_agg(kind order by created_at) = '{welcome,invite}' from public.notifications where user_id = inviter),
    'welcome and invite notifications created in order');
  perform pg_temp.expect(
    (select action = 'share_and_earn' and title = 'Invite a friend, unlock a task for free!'
     from public.notifications where user_id = inviter and kind = 'invite'),
    'invite notification content');
  perform pg_temp.expect(public.check_referral_code(lower(pg_temp.code_of(inviter))), 'code check is case-insensitive');
  perform pg_temp.expect(not public.check_referral_code('ZZZ000') or exists (select 1 from public.referral_codes where referral_code = 'ZZZ000'), 'unknown code rejected');

  v := pg_temp.verify_phone(inviter, '+31612345001');
  perform pg_temp.expect((v ->> 'ok')::boolean, 'inviter phone verified');

  -- Sign-up with a code, email not yet confirmed: referral pending.
  invitee := pg_temp.new_user('invitee@ondemanders.test', false,
    jsonb_build_object('referral_code', pg_temp.code_of(inviter), 'terms_accepted', true));
  perform pg_temp.expect(pg_temp.status_of(invitee) = 'pending', 'referral attached at sign-up');

  -- Partially verified (phone only): no reward, no unlock.
  v := pg_temp.verify_phone(invitee, '+31612345002');
  perform pg_temp.expect((v ->> 'ok')::boolean, 'invitee phone verified');
  perform pg_temp.expect(pg_temp.status_of(invitee) = 'pending', 'no reward before email verification');
  perform pg_temp.expect(pg_temp.credits(inviter) = 0, 'no credit before email verification');
  perform pg_temp.login(invitee);
  perform pg_temp.expect(
    pg_temp.error_of($q$ select public.unlock_contact('warffum-lawn', false) $q$) = 'verification_required',
    'partially verified user cannot unlock');
  perform pg_temp.expect(not (public.get_verification_status() ->> 'fully_verified')::boolean, 'status: not fully verified');

  -- Email confirmation (what the confirmation link does) completes verification: reward.
  update auth.users set email_confirmed_at = now() where id = invitee;
  perform pg_temp.expect(pg_temp.status_of(invitee) = 'rewarded', 'referral rewarded after both verifications');
  perform pg_temp.expect(pg_temp.credits(inviter) = 1, 'inviter got one credit');
  perform pg_temp.expect(
    exists (select 1 from public.notifications where user_id = inviter and kind = 'referral_reward'
            and title = 'You''ve earned a free contact credit!'),
    'reward notification');

  -- Processing again never rewards twice.
  perform private.handle_verification_change(invitee);
  perform private.process_referral(invitee);
  perform pg_temp.expect(pg_temp.credits(inviter) = 1, 'no double reward');

  -- Attaching: self-referral, invalid code, already attached, existing account.
  perform pg_temp.login(inviter);
  perform pg_temp.expect(public.attach_referral_code(pg_temp.code_of(inviter)) = 'self_referral', 'self-referral refused');
  perform pg_temp.expect(public.attach_referral_code('ZZZ999') in ('invalid_code', 'existing_account'), 'invalid code refused');
  perform pg_temp.login(invitee);
  perform pg_temp.expect(public.attach_referral_code(pg_temp.code_of(inviter)) = 'already_attached', 'second attach refused');
  other := pg_temp.new_user('old-account@ondemanders.test', true, '{}', now() - interval '3 days');
  perform pg_temp.login(other);
  perform pg_temp.expect(public.attach_referral_code(pg_temp.code_of(inviter)) = 'existing_account', 'existing account gets no referral');
  perform pg_temp.expect(public.attach_referral_code('ZZZ999') = 'invalid_code', 'invalid code refused');
  other := pg_temp.new_user('verified-already@ondemanders.test', true);
  perform pg_temp.verify_phone(other, '+31612345003');
  perform pg_temp.login(other);
  perform pg_temp.expect(public.attach_referral_code(pg_temp.code_of(inviter)) = 'existing_account', 'verified account gets no referral');

  -- Signing up with an unknown code still creates the account, without a referral.
  other := pg_temp.new_user('bad-code@ondemanders.test', true, '{"referral_code": "NOPE"}');
  perform pg_temp.expect(pg_temp.status_of(other) is null, 'unknown sign-up code ignored');
  perform pg_temp.expect(pg_temp.code_of(other) is not null, 'account with bad code still gets its own code');

  -- Google-style account (email confirmed at creation) attaching afterwards.
  other := pg_temp.new_user('google@ondemanders.test', true);
  perform pg_temp.login(other);
  perform pg_temp.expect(public.attach_referral_code(' ' || lower(pg_temp.code_of(inviter))) = 'attached', 'attach after Google sign-in');
  perform pg_temp.verify_phone(other, '+31612345004');
  perform pg_temp.expect(pg_temp.status_of(other) = 'rewarded', 'second referral rewarded');
  perform pg_temp.expect(pg_temp.credits(inviter) = 2, 'inviter has two credits');

  -- Third referral this month: limit reached, no credit.
  other := pg_temp.new_user('third@ondemanders.test', true, jsonb_build_object('referral_code', pg_temp.code_of(inviter)));
  perform pg_temp.verify_phone(other, '+31612345005');
  perform pg_temp.expect(pg_temp.status_of(other) = 'limit_reached', 'monthly earn limit');
  perform pg_temp.expect(pg_temp.credits(inviter) = 2, 'still two credits');
  perform pg_temp.login(inviter);
  v := public.get_referral_dashboard();
  perform pg_temp.expect((v ->> 'earned_this_month')::int = 2 and (v ->> 'successful_referrals')::int = 3
    and (v ->> 'available_credits')::int = 2 and (v ->> 'monthly_earn_limit')::int = 2, 'dashboard numbers');

  -- Month transition in Europe/Amsterdam: a reward one second before the local month start counts
  -- for last month; the boundary itself is in UTC the previous day/hour.
  perform pg_temp.expect(
    private.month_start() = (date_trunc('month', now() at time zone 'Europe/Amsterdam') at time zone 'Europe/Amsterdam'),
    'month start in Amsterdam time');
  perform pg_temp.expect(extract(hour from private.month_start() at time zone 'UTC') in (22, 23), 'month start is 22:00/23:00 UTC');
  update public.referral_rewards set created_at = private.month_start() - interval '1 second' where user_id = inviter;
  v := public.get_referral_dashboard();
  perform pg_temp.expect((v ->> 'earned_this_month')::int = 0, 'backdated rewards count for last month');
  other := pg_temp.new_user('next-month@ondemanders.test', true, jsonb_build_object('referral_code', pg_temp.code_of(inviter)));
  perform pg_temp.verify_phone(other, '+31612345006');
  perform pg_temp.expect(pg_temp.status_of(other) = 'rewarded', 'new month, new credit');
  update public.referral_rewards set created_at = private.month_start() where user_id = inviter and created_at < private.month_start();
  perform pg_temp.login(inviter);
  v := public.get_referral_dashboard();
  perform pg_temp.expect((v ->> 'earned_this_month')::int = 3, 'reward exactly at local month start counts for this month');
  update public.referral_rewards set created_at = private.month_start() - interval '1 day' where user_id = inviter;

  -- Using credits: three available.
  perform pg_temp.expect(pg_temp.credits(inviter) = 3, 'three credits before unlocking');
  perform pg_temp.login(inviter);
  perform pg_temp.expect(
    pg_temp.error_of($q$ select public.unlock_contact('amsterdam-noord-painting', true) $q$) = 'task_not_eligible',
    'credit cannot pay a fee above the maximum');
  perform pg_temp.expect(
    pg_temp.error_of($q$ select public.unlock_contact('no-such-task', true) $q$) = 'task_unavailable',
    'unknown task fails');
  perform pg_temp.expect(pg_temp.credits(inviter) = 3, 'failed unlocks keep the credit');
  perform pg_temp.expect((public.get_contact_options('warffum-lawn') ->> 'credit_eligible')::boolean, 'contact options: eligible');
  perform pg_temp.expect(
    public.get_contact_options('amsterdam-noord-painting') ->> 'credit_ineligible_reason' = 'task_not_eligible',
    'contact options: fee too high');

  v := public.unlock_contact('warffum-lawn', true);
  perform pg_temp.expect(v ->> 'paid_with' = 'credit', 'unlock with credit');
  perform pg_temp.expect(pg_temp.credits(inviter) = 2 and pg_temp.credits(inviter, 'used') = 1, 'credit consumed');
  perform pg_temp.expect(
    (select used_for_task_id = 'warffum-lawn' from public.referral_rewards where user_id = inviter and status = 'used'),
    'credit records its task');
  perform pg_temp.expect(not exists (select 1 from public.contact_fee_charges where user_id = inviter), 'no fee charged with a credit');
  v := public.unlock_contact('warffum-lawn', true);
  perform pg_temp.expect((v ->> 'already_unlocked')::boolean and pg_temp.credits(inviter) = 2, 'second unlock of the same task is free and keeps credits');
  perform public.unlock_contact('winsum-moving', true);
  perform pg_temp.expect(
    pg_temp.error_of($q$ select public.unlock_contact('groningen-dog', true) $q$) = 'monthly_use_limit_reached',
    'monthly use limit');
  perform pg_temp.expect(pg_temp.credits(inviter) = 1, 'credit kept after hitting the use limit');
  perform pg_temp.expect(
    public.get_contact_options('groningen-dog') ->> 'credit_ineligible_reason' = 'monthly_use_limit_reached',
    'contact options: use limit');
  v := public.unlock_contact('groningen-dog', false);
  perform pg_temp.expect(v ->> 'paid_with' = 'contact_fee', 'paid unlock');
  perform pg_temp.expect(
    (select amount_cents = 150 and status = 'pending' from public.contact_fee_charges where user_id = inviter),
    'pending contact fee charge with the server-side fee');
  -- Last month's usage does not count against this month.
  update public.referral_rewards set used_at = private.month_start() - interval '1 hour' where user_id = inviter and status = 'used';
  perform pg_temp.expect((public.unlock_contact('utrecht-flyers', true) ->> 'paid_with') = 'credit', 'use limit resets with the month');
  perform pg_temp.expect(pg_temp.credits(inviter) = 0, 'all credits used');
  perform pg_temp.expect(
    pg_temp.error_of($q$ select public.unlock_contact('rotterdam-shelves', true) $q$) = 'no_credit_available',
    'no credit left');
  perform pg_temp.expect(not exists (select 1 from public.contact_unlocks where user_id = inviter and task_id = 'rotterdam-shelves'), 'failed unlock leaves nothing behind');

  -- Expiry policy.
  update public.app_settings set referral_credit_expiry_days = 30;
  update public.referral_rewards set created_at = now() - interval '40 days' where user_id = inviter;
  other := pg_temp.new_user('expiry@ondemanders.test', true, jsonb_build_object('referral_code', pg_temp.code_of(inviter)));
  perform pg_temp.verify_phone(other, '+31612345007');
  perform pg_temp.expect(
    (select expires_at is not null from public.referral_rewards where referral_id = (select id from public.referrals where referred_user_id = other)),
    'credits get an expiry date when configured');
  update public.referral_rewards set expires_at = now() - interval '1 minute' where referral_id = (select id from public.referrals where referred_user_id = other);
  perform pg_temp.login(inviter);
  perform pg_temp.expect(
    pg_temp.error_of($q$ select public.unlock_contact('rotterdam-shelves', true) $q$) = 'no_credit_available',
    'expired credit cannot be used');
  perform public.get_referral_dashboard();
  perform pg_temp.expect(pg_temp.credits(inviter, 'expired') = 1, 'credit marked expired');
  update public.app_settings set referral_credit_expiry_days = null;
end;
$$;

-- Phone verification: wrong, expired and blocked codes, cooldown, duplicates.
do $$
declare
  a uuid := pg_temp.new_user('phone-a@ondemanders.test', true);
  b uuid := pg_temp.new_user('phone-b@ondemanders.test', true);
  otp jsonb;
  v jsonb;
  i int;
begin
  otp := public.request_phone_otp(a, '+31612345101', 'ip-1');
  perform pg_temp.expect(otp ->> 'code' ~ '^[0-9]{6}$', 'six-digit code');
  perform pg_temp.expect(
    not exists (select 1 from private.phone_otps where user_id = a and code_hash = otp ->> 'code'),
    'only a hash is stored');
  perform pg_temp.expect(public.request_phone_otp(a, '+31612345101', 'ip-1') ->> 'error' = 'resend_cooldown', 'resend cooldown');
  perform pg_temp.expect(public.request_phone_otp(a, '0612345101', 'ip-1') ->> 'error' = 'invalid_phone', 'non-E.164 refused');

  perform pg_temp.login(a);
  v := public.verify_phone_code('000000');
  if otp ->> 'code' = '000000' then
    v := public.verify_phone_code('111111');
  end if;
  perform pg_temp.expect(v ->> 'error' = 'invalid_code' and (v ->> 'attempts_left')::int = 4, 'wrong code counts an attempt');

  update private.phone_otps set expires_at = now() - interval '1 second' where user_id = a;
  perform pg_temp.expect(public.verify_phone_code(otp ->> 'code') ->> 'error' = 'code_expired', 'expired code refused');

  -- Max attempts: a correct code after five wrong ones is still refused.
  update private.phone_otps set created_at = now() - interval '2 minutes' where user_id = a;
  otp := public.request_phone_otp(a, '+31612345101', 'ip-1');
  for i in 1..5 loop
    perform public.verify_phone_code(case when otp ->> 'code' = '999999' then '888888' else '999999' end);
  end loop;
  perform pg_temp.expect(public.verify_phone_code(otp ->> 'code') ->> 'error' = 'too_many_attempts', 'max attempts');

  -- Per-user hourly limit (5 by default): two sends so far, three more allowed.
  for i in 1..3 loop
    update private.phone_otps set created_at = created_at - interval '2 minutes' where user_id = a;
    perform pg_temp.expect(public.request_phone_otp(a, '+31612345101', 'ip-1') ? 'code', 'send within the hourly limit');
  end loop;
  update private.phone_otps set created_at = created_at - interval '2 minutes' where user_id = a;
  perform pg_temp.expect(public.request_phone_otp(a, '+31612345101', 'ip-1') ->> 'error' = 'too_many_requests', 'per-user rate limit');

  -- Duplicate phone: b requests a code for a number a then verifies first.
  delete from private.phone_otps where user_id = a;
  otp := public.request_phone_otp(b, '+31612345102', 'ip-2');
  perform pg_temp.expect((pg_temp.verify_phone(a, '+31612345102') ->> 'ok')::boolean, 'a verifies the number');
  perform pg_temp.login(b);
  perform pg_temp.expect(public.verify_phone_code(otp ->> 'code') ->> 'error' = 'phone_in_use', 'b cannot verify the same number');
  perform pg_temp.expect(public.request_phone_otp(b, '+31612345102', 'ip-2') ->> 'error' = 'phone_in_use', 'b cannot request it either');
  perform pg_temp.expect(public.request_phone_otp(a, '+31612345102', 'ip-1') ->> 'error' = 'already_verified', 'already verified');
  perform pg_temp.expect(
    pg_temp.error_of($q$ insert into public.user_verifications (user_id, phone_e164, phone_verified_at)
      select id, '+31612345102', now() from auth.users where email = 'phone-b@ondemanders.test'
      on conflict (user_id) do update set phone_e164 = excluded.phone_e164, phone_verified_at = excluded.phone_verified_at $q$)
      like 'duplicate key%',
    'unique index on verified phones');

  -- Deleting the account frees the number.
  delete from auth.users where id = a;
  perform pg_temp.expect((pg_temp.verify_phone(b, '+31612345102') ->> 'ok')::boolean, 'number free after account deletion');
end;
$$;

-- Fraud rules: inviter must be verified, re-used phones and suspicious patterns.
do $$
declare
  inviter uuid := pg_temp.new_user('fraud-inviter@ondemanders.test', true);
  invitee uuid;
  second uuid;
begin
  invitee := pg_temp.new_user('fraud-1@ondemanders.test', true,
    jsonb_build_object('referral_code', pg_temp.code_of(inviter), 'device_id', 'device-1'));
  perform pg_temp.verify_phone(invitee, '+31612345201');
  perform pg_temp.expect(pg_temp.status_of(invitee) = 'pending'
    and (select status_reason from public.referrals where referred_user_id = invitee) = 'waiting_for_referrer_verification',
    'waits for the inviter to verify');
  perform pg_temp.verify_phone(inviter, '+31612345200');
  perform pg_temp.expect(pg_temp.status_of(invitee) = 'rewarded', 'rewarded once the inviter verifies');

  -- Same device as an earlier referral of this inviter: held for review, no credit.
  second := pg_temp.new_user('fraud-2@ondemanders.test', true,
    jsonb_build_object('referral_code', pg_temp.code_of(inviter), 'device_id', 'device-1'));
  perform pg_temp.verify_phone(second, '+31612345202');
  perform pg_temp.expect(pg_temp.status_of(second) = 'review', 'same device held for review');
  perform pg_temp.expect(pg_temp.credits(inviter) = 1, 'no credit while in review');
  perform pg_temp.expect(public.review_referral((select id from public.referrals where referred_user_id = second), true) = 'rewarded', 'approved after review');
  perform pg_temp.expect(pg_temp.credits(inviter) = 2, 'credit after approval');

  -- The invitee deletes the account and signs up again with the same phone: no second credit.
  delete from auth.users where id = invitee;
  perform pg_temp.expect(pg_temp.credits(inviter) = 2, 'earned credit kept after the invitee leaves');
  update public.referral_rewards set created_at = private.month_start() - interval '1 day' where user_id = inviter;
  invitee := pg_temp.new_user('fraud-3@ondemanders.test', true, jsonb_build_object('referral_code', pg_temp.code_of(inviter)));
  perform pg_temp.verify_phone(invitee, '+31612345201');
  perform pg_temp.expect(pg_temp.status_of(invitee) = 'rejected', 're-used phone rejected');
  perform pg_temp.expect(pg_temp.credits(inviter) = 2, 'no credit for a re-used phone');
end;
$$;

-- Row level security: users only read their own rows and cannot write.
do $$
declare
  a uuid := pg_temp.new_user('rls-a@ondemanders.test', true);
  b uuid := pg_temp.new_user('rls-b@ondemanders.test', true, jsonb_build_object('referral_code', pg_temp.code_of(a)));
  n bigint;
begin
  perform pg_temp.login(b);
  set local role authenticated;
  select count(*) into n from public.notifications;
  perform pg_temp.expect(n = 2, 'own notifications only');
  select count(*) into n from public.referral_codes;
  perform pg_temp.expect(n = 1, 'own referral code only');
  select count(*) into n from public.user_verifications;
  perform pg_temp.expect(n = 1, 'own verification only');
  perform pg_temp.expect(pg_temp.error_of('insert into public.referral_rewards (user_id) values (auth.uid())') like 'permission denied%', 'cannot create rewards');
  perform pg_temp.expect(pg_temp.error_of('update public.user_verifications set phone_verified_at = now()') like 'permission denied%', 'cannot fake phone verification');
  perform pg_temp.expect(pg_temp.error_of('update public.notifications set read_at = now()') like 'permission denied%', 'cannot update notifications directly');
  perform pg_temp.expect(pg_temp.error_of('select * from private.phone_otps') like 'permission denied%', 'no access to codes');
  perform pg_temp.expect(pg_temp.error_of($q$ select public.request_phone_otp(auth.uid(), '+31612345301', null) $q$) like 'permission denied%', 'cannot generate codes directly');
  perform pg_temp.expect(pg_temp.error_of('select public.review_referral(gen_random_uuid(), true)') like 'permission denied%', 'cannot approve referrals');
  perform public.mark_notifications_read(array(select id from public.notifications));
  select count(*) into n from public.notifications where read_at is null;
  perform pg_temp.expect(n = 0, 'notifications marked read through the RPC');
  reset role;
  perform pg_temp.login(a);
  set local role authenticated;
  select count(*) into n from public.referrals;
  perform pg_temp.expect(n = 1, 'inviter sees the referral');
  select count(*) into n from public.notifications;
  perform pg_temp.expect(n = 2 and not exists (select 1 from public.notifications where read_at is not null), 'b''s read state not visible or applied to a');
  reset role;
end;
$$;

select 'ALL REFERRAL TESTS PASSED' as result;

rollback;
