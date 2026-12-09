-- The private tables are only used by SECURITY DEFINER functions. Explicit deny-all policies make
-- that intent visible (and keep them closed if the private schema is ever exposed).

create policy "No direct access" on private.phone_otps
  as restrictive for all to anon, authenticated using (false) with check (false);

create policy "No direct access" on private.referred_phones
  as restrictive for all to anon, authenticated using (false) with check (false);
