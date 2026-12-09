-- Responding to a task unlocks the client's contact details. That costs a contact fee, or one free
-- contact credit from the referral programme. Only fully verified accounts can unlock.
--
-- Tasks still live in the app as test data, so the contact fee per task is kept here on the server
-- (task_contact_fees) rather than trusted from the app. When real tasks move to the database this
-- table is replaced by a fee column on the tasks table.

create table public.task_contact_fees (
  task_id text primary key,
  title text not null,
  task_price_cents integer not null check (task_price_cents >= 0),
  contact_fee_cents integer not null check (contact_fee_cents >= 0),
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.task_contact_fees (task_id, title, task_price_cents, contact_fee_cents) values
  ('warffum-lawn', 'Mow the lawn', 2500, 250),
  ('winsum-moving', 'Carry boxes to the attic', 3500, 250),
  ('middelstum-windows', 'Clean the windows', 4000, 250),
  ('groningen-wardrobe', 'Assemble a wardrobe', 4500, 250),
  ('groningen-groceries', 'Do the weekly groceries', 1500, 150),
  ('groningen-dog', 'Walk the dog', 1200, 150),
  ('amsterdam-noord-bike', 'Fix a flat bike tyre', 2000, 250),
  -- Above the default maximum a free credit covers (500), so credits can't be used here.
  ('amsterdam-noord-painting', 'Paint a bedroom wall', 6000, 600),
  ('amsterdam-noord-plants', 'Water the plants for a week', 2500, 250),
  ('amsterdam-zuid-moving', 'Help move a sofa', 3000, 250),
  ('amsterdam-zuid-cleaning', 'Clean an apartment', 5500, 450),
  ('amsterdam-zuid-laptop', 'Set up a new laptop', 3500, 250),
  ('utrecht-flyers', 'Hand out flyers', 4000, 250),
  ('rotterdam-shelves', 'Hang three shelves', 3000, 250);

alter table public.task_contact_fees enable row level security;
create policy "Signed-in users can read contact fees"
  on public.task_contact_fees for select to authenticated using (true);
revoke insert, update, delete, truncate on public.task_contact_fees from anon, authenticated;

create table public.contact_unlocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  task_id text not null references public.task_contact_fees (task_id),
  contact_fee_cents integer not null,
  paid_with text not null check (paid_with in ('credit', 'contact_fee')),
  reward_id uuid unique references public.referral_rewards (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, task_id)
);

create index contact_unlocks_task_idx on public.contact_unlocks (task_id);

-- Contact fees owed for unlocks without a credit. Payment collection is not built yet: rows stay
-- pending until a payment provider marks them paid (see docs/referral-system.md).
create table public.contact_fee_charges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  unlock_id uuid not null unique references public.contact_unlocks (id) on delete cascade,
  amount_cents integer not null check (amount_cents >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'cancelled')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index contact_fee_charges_user_idx on public.contact_fee_charges (user_id, created_at desc);

alter table public.contact_unlocks enable row level security;
alter table public.contact_fee_charges enable row level security;
create policy "Users can read their own unlocks"
  on public.contact_unlocks for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can read their own contact fee charges"
  on public.contact_fee_charges for select to authenticated
  using ((select auth.uid()) = user_id);
revoke insert, update, delete, truncate on public.contact_unlocks, public.contact_fee_charges
  from anon, authenticated;

-- What the Task Details screen needs to offer: the fee, whether a credit can pay it, and whether
-- the task is already unlocked.
create or replace function public.get_contact_options(p_task_id text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.app_settings := private.settings();
  v_user uuid := auth.uid();
  t public.task_contact_fees;
  u public.contact_unlocks;
  v_credits integer;
  v_used integer;
  v_reason text;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;
  select * into t from public.task_contact_fees where task_id = p_task_id;
  if not found then
    return jsonb_build_object('available', false);
  end if;
  perform private.expire_credits(v_user);
  select * into u from public.contact_unlocks where user_id = v_user and task_id = p_task_id;
  select count(*) into v_credits from public.referral_rewards where user_id = v_user and status = 'available';
  select count(*) into v_used from public.referral_rewards
  where user_id = v_user and used_at >= private.month_start();

  v_reason := case
    when v_credits = 0 then 'no_credit_available'
    when t.contact_fee_cents > s.referral_credit_max_contact_fee_cents then 'task_not_eligible'
    when v_used >= s.referral_monthly_use_limit then 'monthly_use_limit_reached'
  end;

  return jsonb_build_object(
    'available', t.is_open,
    'contact_fee_cents', t.contact_fee_cents,
    'unlocked', u.id is not null,
    'paid_with', u.paid_with,
    'available_credits', v_credits,
    'credit_eligible', v_reason is null,
    'credit_ineligible_reason', v_reason,
    'max_contact_fee_cents', s.referral_credit_max_contact_fee_cents,
    'fully_verified', private.is_fully_verified(v_user)
  );
end;
$$;

-- Unlocks a task's contact details. With p_use_credit the oldest available credit pays the contact
-- fee; it is consumed in the same transaction as the unlock, so any failure keeps the credit.
-- Without it a pending contact fee charge is recorded. Errors are raised with a code as message.
create or replace function public.unlock_contact(p_task_id text, p_use_credit boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.app_settings := private.settings();
  v_user uuid := auth.uid();
  t public.task_contact_fees;
  u public.contact_unlocks;
  v_reward uuid;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;
  if not private.is_fully_verified(v_user) then
    raise exception 'verification_required';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('unlock:' || v_user::text, 0));

  select * into u from public.contact_unlocks where user_id = v_user and task_id = p_task_id;
  if found then
    return jsonb_build_object('unlock_id', u.id, 'paid_with', u.paid_with, 'already_unlocked', true);
  end if;

  select * into t from public.task_contact_fees where task_id = p_task_id;
  if not found or not t.is_open then
    raise exception 'task_unavailable';
  end if;

  if coalesce(p_use_credit, false) then
    perform private.expire_credits(v_user);
    if t.contact_fee_cents > s.referral_credit_max_contact_fee_cents then
      raise exception 'task_not_eligible';
    end if;
    if (select count(*) from public.referral_rewards
        where user_id = v_user and used_at >= private.month_start()) >= s.referral_monthly_use_limit then
      raise exception 'monthly_use_limit_reached';
    end if;
    select id into v_reward
    from public.referral_rewards
    where user_id = v_user and status = 'available'
    order by created_at
    limit 1
    for update skip locked;
    if not found then
      raise exception 'no_credit_available';
    end if;

    insert into public.contact_unlocks (user_id, task_id, contact_fee_cents, paid_with, reward_id)
    values (v_user, p_task_id, t.contact_fee_cents, 'credit', v_reward)
    returning * into u;
    update public.referral_rewards
    set status = 'used', used_at = now(), used_for_task_id = p_task_id
    where id = v_reward;
  else
    insert into public.contact_unlocks (user_id, task_id, contact_fee_cents, paid_with)
    values (v_user, p_task_id, t.contact_fee_cents, 'contact_fee')
    returning * into u;
    insert into public.contact_fee_charges (user_id, unlock_id, amount_cents)
    values (v_user, u.id, t.contact_fee_cents);
  end if;

  return jsonb_build_object('unlock_id', u.id, 'paid_with', u.paid_with, 'already_unlocked', false);
end;
$$;

revoke all on all functions in schema private from public, anon, authenticated;
revoke execute on function public.get_contact_options(text) from public, anon;
grant execute on function public.get_contact_options(text) to authenticated;
revoke execute on function public.unlock_contact(text, boolean) from public, anon;
grant execute on function public.unlock_contact(text, boolean) to authenticated;
