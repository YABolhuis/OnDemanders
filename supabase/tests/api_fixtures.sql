-- Fixture users for supabase/tests/api_test.sh (run as postgres). Remove them afterwards with
-- supabase/tests/api_cleanup.sql.
--
--   api-inviter@ondemanders.test  email and phone verified, has a referral code
--   api-invitee@ondemanders.test  email confirmed, signed up with the inviter's code, phone not verified
--   api-other@ondemanders.test    email confirmed, nothing else
--
-- All passwords: Test-password-123

do $$
declare
  v_inviter uuid := gen_random_uuid();
  v_email text;
  v_id uuid;
  v_otp jsonb;
begin
  foreach v_email in array array['api-inviter@ondemanders.test', 'api-invitee@ondemanders.test', 'api-other@ondemanders.test'] loop
    v_id := case when v_email like 'api-inviter%' then v_inviter else gen_random_uuid() end;
    insert into auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      -- Auth fails to sign in users whose token columns are null.
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      v_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', v_email,
      extensions.crypt('Test-password-123', extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}',
      case when v_email like 'api-invitee%'
        then jsonb_build_object('referral_code', (select referral_code from public.referral_codes where user_id = v_inviter))
        else '{}'::jsonb end,
      now(), now(), '', '', '', ''
    );
    insert into auth.identities (id, user_id, provider_id, provider, identity_data, created_at, updated_at, last_sign_in_at)
    values (gen_random_uuid(), v_id, v_id::text, 'email',
      jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true), now(), now(), now());
  end loop;

  v_otp := public.request_phone_otp(v_inviter, '+31612349001', null);
  perform set_config('request.jwt.claims', json_build_object('sub', v_inviter)::text, true);
  perform public.verify_phone_code(v_otp ->> 'code');
end;
$$;

select email, referral_code, v.phone_verified_at is not null as phone_verified
from auth.users u
join public.referral_codes c on c.user_id = u.id
join public.user_verifications v on v.user_id = u.id
where email like 'api-%@ondemanders.test';
