-- Grano Cafe: initial schema. Apply with `supabase db push` after linking a project.
create extension if not exists pgcrypto;

create type public.access_role as enum ('customer', 'cashier', 'owner');
create type public.loyalty_movement as enum ('stamp_added', 'reward_redeemed', 'correction');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (length(trim(full_name)) between 2 and 100),
  phone text not null,
  role public.access_role not null default 'customer',
  is_active boolean not null default true,
  qr_code uuid not null default gen_random_uuid() unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id),
  name text not null,
  description text not null default '',
  price numeric(10,2) not null check (price >= 0),
  image_path text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.rewards (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  stamps_required integer not null check (stamps_required > 0),
  image_path text,
  conditions text not null default 'Canje presencial en caja.',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.loyalty_accounts (
  customer_id uuid primary key references public.profiles(id) on delete cascade,
  stamp_balance integer not null default 0 check (stamp_balance >= 0),
  total_stamps_received integer not null default 0 check (total_stamps_received >= 0),
  updated_at timestamptz not null default now()
);
create table public.loyalty_transactions (
  id uuid primary key default gen_random_uuid(),
  idempotency_key uuid not null unique,
  customer_id uuid not null references public.profiles(id),
  cashier_id uuid not null references public.profiles(id),
  movement public.loyalty_movement not null,
  stamps integer not null check (stamps > 0),
  reward_id uuid references public.rewards(id),
  note text,
  created_at timestamptz not null default now(),
  constraint reward_matches_movement check (
    (movement = 'reward_redeemed' and reward_id is not null) or
    (movement <> 'reward_redeemed' and reward_id is null)
  )
);
create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  image_path text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create table public.cafe_settings (
  id boolean primary key default true check (id),
  cafe_name text not null default 'Grano Café',
  logo_path text,
  contact_phone text,
  contact_email text,
  address text,
  opening_hours jsonb not null default '{}'::jsonb,
  stamps_per_visit integer not null default 1 check (stamps_per_visit > 0),
  updated_at timestamptz not null default now()
);
create index products_category_active_idx on public.products(category_id, is_active, is_available);
create index transactions_customer_created_idx on public.loyalty_transactions(customer_id, created_at desc);
create index transactions_cashier_created_idx on public.loyalty_transactions(cashier_id, created_at desc);
create index promotions_active_dates_idx on public.promotions(is_active, starts_at, ends_at);

create function public.current_access_role()
returns public.access_role language sql stable security definer set search_path = ''
as $$ select p.role from public.profiles p where p.id = (select auth.uid()) and p.is_active $$;
create function public.is_staff()
returns boolean language sql stable security definer set search_path = ''
as $$ select coalesce(public.current_access_role() in ('cashier', 'owner'), false) $$;
create function public.is_owner()
returns boolean language sql stable security definer set search_path = ''
as $$ select coalesce(public.current_access_role() = 'owner', false) $$;

create function public.create_customer_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', 'Cliente'), coalesce(new.raw_user_meta_data ->> 'phone', ''), 'customer');
  insert into public.loyalty_accounts (customer_id) values (new.id);
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.create_customer_profile();

create function public.protect_profile_role()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_owner() then
    raise exception 'Only an owner can change staff access';
  end if;
  return new;
end;
$$;
create trigger protect_profile_role before update on public.profiles
for each row execute function public.protect_profile_role();

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.rewards enable row level security;
alter table public.loyalty_accounts enable row level security;
alter table public.loyalty_transactions enable row level security;
alter table public.promotions enable row level security;
alter table public.cafe_settings enable row level security;

revoke insert, delete on public.profiles from anon, authenticated;
revoke update on public.profiles from anon, authenticated;
grant update (full_name, phone) on public.profiles to authenticated;
grant update (role, is_active) on public.profiles to authenticated;

create policy "Profiles visible to owner or self" on public.profiles for select to authenticated
using (id = (select auth.uid()) or public.is_owner());
create policy "Staff can find customers" on public.profiles for select to authenticated
using (public.is_staff() and role = 'customer');
create policy "Users update own contact details" on public.profiles for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "Owner manages staff profiles" on public.profiles for update to authenticated
using (public.is_owner()) with check (public.is_owner());
create policy "Public sees active categories" on public.categories for select to anon, authenticated using (is_active);
create policy "Owner manages categories" on public.categories for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "Public sees available products" on public.products for select to anon, authenticated using (is_active and is_available);
create policy "Staff sees products" on public.products for select to authenticated using (public.is_staff());
create policy "Owner manages products" on public.products for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "Public sees active rewards" on public.rewards for select to anon, authenticated using (is_active);
create policy "Owner manages rewards" on public.rewards for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "Customer or staff reads loyalty accounts" on public.loyalty_accounts for select to authenticated
using (customer_id = (select auth.uid()) or public.is_staff());
create policy "Customer or staff reads transactions" on public.loyalty_transactions for select to authenticated
using (customer_id = (select auth.uid()) or public.is_staff());
create policy "Public sees current promotions" on public.promotions for select to anon, authenticated
using (is_active and now() between starts_at and ends_at);
create policy "Owner manages promotions" on public.promotions for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "Public reads cafe settings" on public.cafe_settings for select to anon, authenticated using (true);
create policy "Owner manages cafe settings" on public.cafe_settings for all to authenticated using (public.is_owner()) with check (public.is_owner());

create function public.add_stamps(p_customer_id uuid, p_stamps integer, p_idempotency_key uuid, p_note text default null)
returns public.loyalty_transactions language plpgsql security definer set search_path = ''
as $$
declare result public.loyalty_transactions;
begin
  if not public.is_staff() then raise exception 'Staff access required'; end if;
  if p_stamps < 1 or p_stamps > 20 then raise exception 'Stamp amount must be between 1 and 20'; end if;
  insert into public.loyalty_transactions (idempotency_key, customer_id, cashier_id, movement, stamps, note)
  values (p_idempotency_key, p_customer_id, (select auth.uid()), 'stamp_added', p_stamps, p_note)
  on conflict (idempotency_key) do nothing returning * into result;
  if result.id is null then
    select * into result from public.loyalty_transactions where idempotency_key = p_idempotency_key;
    if result.customer_id <> p_customer_id or result.movement <> 'stamp_added' then raise exception 'Idempotency key already used'; end if;
    return result;
  end if;
  update public.loyalty_accounts set stamp_balance = stamp_balance + p_stamps,
    total_stamps_received = total_stamps_received + p_stamps, updated_at = now()
  where customer_id = p_customer_id;
  if not found then raise exception 'Customer loyalty account not found'; end if;
  return result;
end;
$$;

create function public.redeem_reward(p_customer_id uuid, p_reward_id uuid, p_idempotency_key uuid)
returns public.loyalty_transactions language plpgsql security definer set search_path = ''
as $$
declare result public.loyalty_transactions; required_stamps integer;
begin
  if not public.is_staff() then raise exception 'Staff access required'; end if;
  select stamps_required into required_stamps from public.rewards where id = p_reward_id and is_active;
  if required_stamps is null then raise exception 'Reward is not available'; end if;
  insert into public.loyalty_transactions (idempotency_key, customer_id, cashier_id, movement, stamps, reward_id)
  values (p_idempotency_key, p_customer_id, (select auth.uid()), 'reward_redeemed', required_stamps, p_reward_id)
  on conflict (idempotency_key) do nothing returning * into result;
  if result.id is null then
    select * into result from public.loyalty_transactions where idempotency_key = p_idempotency_key;
    if result.customer_id <> p_customer_id or result.movement <> 'reward_redeemed' or result.reward_id <> p_reward_id then raise exception 'Idempotency key already used'; end if;
    return result;
  end if;
  update public.loyalty_accounts set stamp_balance = stamp_balance - required_stamps, updated_at = now()
  where customer_id = p_customer_id and stamp_balance >= required_stamps;
  if not found then raise exception 'Not enough stamps'; end if;
  return result;
end;
$$;

revoke all on function public.add_stamps(uuid, integer, uuid, text) from public, anon;
revoke all on function public.redeem_reward(uuid, uuid, uuid) from public, anon;
grant execute on function public.add_stamps(uuid, integer, uuid, text) to authenticated;
grant execute on function public.redeem_reward(uuid, uuid, uuid) to authenticated;
revoke insert, delete on public.loyalty_transactions from anon, authenticated;
revoke insert, update, delete on public.loyalty_accounts from anon, authenticated;

insert into public.categories (name, slug, sort_order) values
  ('Cafés', 'cafes', 1), ('Bebidas frías', 'bebidas-frias', 2), ('Frappés', 'frappes', 3), ('Postres', 'postres', 4), ('Salados', 'salados', 5)
on conflict (slug) do nothing;
insert into public.products (category_id, name, description, price, image_path, is_featured)
select c.id, demo.name, demo.description, demo.price, demo.image_path, demo.is_featured
from (values
  ('cafes','Cappuccino','Espresso doble, leche sedosa y un toque de cacao.',22.00,'demo/cappuccino.jpg',true),
  ('cafes','Mocaccino','Chocolate artesanal, espresso y leche cremosa.',25.00,'demo/mocaccino.jpg',true),
  ('frappes','Frappé de caramelo','Café frío, caramelo salado y crema batida.',30.00,'demo/frappe-caramelo.jpg',true),
  ('postres','Croissant','Hojaldre de mantequilla, recién horneado cada mañana.',15.00,'demo/croissant.jpg',false),
  ('postres','Cheesecake','Queso crema suave sobre base de galleta.',28.00,'demo/cheesecake.jpg',false),
  ('salados','Panini','Jamón, queso fundido y pesto en pan artesanal.',32.00,'demo/panini.jpg',false)
) as demo(category_slug,name,description,price,image_path,is_featured)
join public.categories c on c.slug = demo.category_slug
where not exists (select 1 from public.products p where p.name = demo.name);
insert into public.rewards (name, description, stamps_required, image_path, conditions)
select 'Café gratis', 'Un espresso, latte o cappuccino de la casa.', 8, 'demo/reward-coffee.jpg', 'Canje presencial en caja.'
where not exists (select 1 from public.rewards where name = 'Café gratis');
insert into public.promotions (title, description, image_path, starts_at, ends_at)
select 'Una tarde más dulce', 'Acompaña tu café con 20% de descuento en postres.', 'demo/promo-tarde.jpg', now() - interval '1 day', now() + interval '30 days'
where not exists (select 1 from public.promotions where title = 'Una tarde más dulce');
insert into public.cafe_settings (id) values (true) on conflict (id) do nothing;

insert into storage.buckets (id, name, public) values ('cafe-images', 'cafe-images', true)
on conflict (id) do nothing;
create policy "Public reads cafe imagery" on storage.objects for select to anon, authenticated using (bucket_id = 'cafe-images');
create policy "Owner uploads cafe imagery" on storage.objects for insert to authenticated with check (bucket_id = 'cafe-images' and public.is_owner());
create policy "Owner updates cafe imagery" on storage.objects for update to authenticated using (bucket_id = 'cafe-images' and public.is_owner()) with check (bucket_id = 'cafe-images' and public.is_owner());
create policy "Owner removes cafe imagery" on storage.objects for delete to authenticated using (bucket_id = 'cafe-images' and public.is_owner());

