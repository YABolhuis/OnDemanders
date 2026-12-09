-- Removes every test account and its rows (all tables cascade from auth.users). Run as postgres.
delete from private.referred_phones
where referral_id in (
  select r.id from public.referrals r
  join auth.users u on u.id = r.referred_user_id
  where u.email like '%@ondemanders.test'
);
delete from auth.users where email like '%@ondemanders.test';
