create extension if not exists "pgcrypto";

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete cascade,
  full_name text not null,
  email text,
  phone text,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  customer_reference text unique,
  source text not null default 'online',
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.admin_roles (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'owner_admin',
  granted_at timestamptz not null default now(),
  granted_by uuid references public.profiles(id),
  revoked_at timestamptz,
  unique(profile_id, role)
);

create table public.measurement_profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  default_unit text not null default 'cm' check (default_unit in ('cm', 'in')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.measurement_profile_fields (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.measurement_profiles(id) on delete cascade,
  key text not null,
  label text not null,
  position integer not null default 0,
  required boolean not null default false,
  min_value numeric(8,2),
  max_value numeric(8,2),
  help_text text,
  unique(profile_id, key)
);

create table public.measurement_records (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  profile_id uuid not null references public.measurement_profiles(id),
  unit text not null check (unit in ('cm', 'in')),
  measured_at date not null,
  source text not null check (source in ('in_store', 'customer_submission', 'import')),
  status text not null default 'pending' check (status in ('pending', 'confirmed')),
  previous_record_id uuid references public.measurement_records(id),
  recorded_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.measurement_values (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references public.measurement_records(id) on delete cascade,
  field_id uuid not null references public.measurement_profile_fields(id),
  value numeric(8,2) not null,
  unique(record_id, field_id)
);

create table public.measurement_notes (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references public.measurement_records(id) on delete cascade,
  author_id uuid references public.profiles(id),
  note text not null,
  created_at timestamptz not null default now()
);

create table public.product_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.product_categories(id),
  name text not null,
  slug text not null unique,
  description text,
  base_price_ngn numeric(12,2),
  product_type text not null default 'made_to_measure' check (product_type in ('made_to_measure', 'ready_to_wear')),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  sku text unique,
  price_ngn numeric(12,2),
  available boolean not null default true
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  alt_text text,
  position integer not null default 0
);

create table public.product_collections (
  product_id uuid references public.products(id) on delete cascade,
  collection_id uuid references public.collections(id) on delete cascade,
  primary key (product_id, collection_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  order_reference text not null unique,
  status text not null default 'pending',
  measurement_record_id uuid references public.measurement_records(id),
  destination_country text,
  destination_state text,
  destination_city text,
  delivery_method text,
  customer_note text,
  internal_note text,
  subtotal_ngn numeric(12,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id),
  variant_id uuid references public.product_variants(id),
  product_name text not null,
  quantity integer not null default 1 check (quantity > 0),
  unit_price_ngn numeric(12,2),
  customization jsonb not null default '{}'::jsonb
);

create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  previous_status text,
  next_status text not null,
  changed_by uuid references public.profiles(id),
  reason text,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index measurement_records_customer_id_idx on public.measurement_records(customer_id);
create index measurement_records_measured_at_idx on public.measurement_records(measured_at desc);
create index orders_customer_id_idx on public.orders(customer_id);
create index orders_status_idx on public.orders(status);
create index profiles_phone_idx on public.profiles(phone);
create index profiles_full_name_idx on public.profiles(full_name);

alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.admin_roles enable row level security;
alter table public.measurement_profiles enable row level security;
alter table public.measurement_profile_fields enable row level security;
alter table public.measurement_records enable row level security;
alter table public.measurement_values enable row level security;
alter table public.measurement_notes enable row level security;
alter table public.orders enable row level security;
alter table public.audit_logs enable row level security;

create or replace function public.is_owner_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_roles ar
    join public.profiles p on p.id = ar.profile_id
    where p.auth_user_id = auth.uid()
      and ar.role = 'owner_admin'
      and ar.revoked_at is null
  );
$$;

create or replace function public.customer_id_for_auth_user()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select c.id
  from public.customers c
  join public.profiles p on p.id = c.profile_id
  where p.auth_user_id = auth.uid()
  limit 1;
$$;

create policy profiles_customer_select on public.profiles
  for select using (
    auth_user_id = auth.uid()
    or public.is_owner_admin()
  );

create policy profiles_customer_update on public.profiles
  for update using (auth_user_id = auth.uid())
  with check (auth_user_id = auth.uid());

create policy customers_customer_select on public.customers
  for select using (
    id = public.customer_id_for_auth_user()
    or public.is_owner_admin()
  );

create policy customers_admin_insert on public.customers
  for insert with check (public.is_owner_admin());

create policy customers_admin_update on public.customers
  for update using (public.is_owner_admin())
  with check (public.is_owner_admin());

create policy admin_roles_owner_select on public.admin_roles
  for select using (public.is_owner_admin());

create policy admin_roles_owner_insert on public.admin_roles
  for insert with check (public.is_owner_admin());

create policy admin_roles_owner_update on public.admin_roles
  for update using (public.is_owner_admin())
  with check (public.is_owner_admin());

create policy measurement_profiles_public_read on public.measurement_profiles
  for select using (active = true or public.is_owner_admin());

create policy measurement_profile_fields_public_read on public.measurement_profile_fields
  for select using (
    exists (
      select 1
      from public.measurement_profiles mp
      where mp.id = profile_id
        and (mp.active = true or public.is_owner_admin())
    )
  );

create policy measurement_records_owner_read on public.measurement_records
  for select using (
    customer_id = public.customer_id_for_auth_user()
    or public.is_owner_admin()
  );

create policy measurement_records_owner_insert on public.measurement_records
  for insert with check (public.is_owner_admin());

create policy measurement_records_owner_update on public.measurement_records
  for update using (public.is_owner_admin())
  with check (public.is_owner_admin());

create policy measurement_values_owner_read on public.measurement_values
  for select using (
    exists (
      select 1
      from public.measurement_records mr
      where mr.id = record_id
        and (
          mr.customer_id = public.customer_id_for_auth_user()
          or public.is_owner_admin()
        )
    )
  );

create policy measurement_values_owner_insert on public.measurement_values
  for insert with check (public.is_owner_admin());

create policy measurement_values_owner_update on public.measurement_values
  for update using (public.is_owner_admin())
  with check (public.is_owner_admin());

create policy measurement_notes_owner_read on public.measurement_notes
  for select using (
    exists (
      select 1
      from public.measurement_records mr
      where mr.id = record_id
        and (
          mr.customer_id = public.customer_id_for_auth_user()
          or public.is_owner_admin()
        )
    )
  );

create policy measurement_notes_owner_insert on public.measurement_notes
  for insert with check (public.is_owner_admin());

create policy orders_customer_read on public.orders
  for select using (
    customer_id = public.customer_id_for_auth_user()
    or public.is_owner_admin()
  );

create policy orders_customer_insert on public.orders
  for insert with check (
    customer_id = public.customer_id_for_auth_user()
  );

create policy orders_owner_update on public.orders
  for update using (public.is_owner_admin())
  with check (public.is_owner_admin());

create policy audit_logs_owner_read on public.audit_logs
  for select using (public.is_owner_admin());

create policy audit_logs_owner_insert on public.audit_logs
  for insert with check (public.is_owner_admin());
