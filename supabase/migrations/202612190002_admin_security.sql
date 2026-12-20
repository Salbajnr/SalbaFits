create table if not exists public.site_content (
  id uuid primary key default gen_random_uuid(),
  content_key text not null unique,
  content jsonb not null default '{}'::jsonb,
  published boolean not null default false,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_internal_notes (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  author_id uuid references public.profiles(id),
  note text not null,
  created_at timestamptz not null default now()
);

alter table public.measurement_notes
  add column if not exists customer_visible boolean not null default false;

alter table public.orders add column if not exists destination_postcode text;
alter table public.orders add column if not exists destination_address text;

insert into public.order_internal_notes (order_id, note, created_at)
select id, internal_note, updated_at
from public.orders
where internal_note is not null and length(trim(internal_note)) > 0;

alter table public.orders drop column if exists internal_note;

alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.admin_roles enable row level security;
alter table public.measurement_profiles enable row level security;
alter table public.measurement_profile_fields enable row level security;
alter table public.measurement_records enable row level security;
alter table public.measurement_values enable row level security;
alter table public.measurement_notes enable row level security;
alter table public.product_categories enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.product_collections enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.order_internal_notes enable row level security;
alter table public.audit_logs enable row level security;
alter table public.site_content enable row level security;

create or replace function public.is_owner_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_roles ar
    join public.profiles p on p.id = ar.profile_id
    where p.auth_user_id = (select auth.uid())
      and ar.role = 'owner_admin'
      and ar.revoked_at is null
  );
$$;

create or replace function public.customer_id_for_auth_user()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select c.id
  from public.customers c
  join public.profiles p on p.id = c.profile_id
  where p.auth_user_id = (select auth.uid())
  limit 1;
$$;

revoke all on function public.is_owner_admin() from public;
grant execute on function public.is_owner_admin() to anon, authenticated;
revoke all on function public.customer_id_for_auth_user() from public;
grant execute on function public.customer_id_for_auth_user() to anon, authenticated;

drop policy if exists profiles_customer_select on public.profiles;
drop policy if exists profiles_customer_update on public.profiles;
drop policy if exists customers_customer_select on public.customers;
drop policy if exists customers_admin_insert on public.customers;
drop policy if exists customers_admin_update on public.customers;
drop policy if exists admin_roles_owner_select on public.admin_roles;
drop policy if exists admin_roles_owner_insert on public.admin_roles;
drop policy if exists admin_roles_owner_update on public.admin_roles;
drop policy if exists measurement_profiles_public_read on public.measurement_profiles;
drop policy if exists measurement_profile_fields_public_read on public.measurement_profile_fields;
drop policy if exists measurement_records_owner_read on public.measurement_records;
drop policy if exists measurement_records_owner_insert on public.measurement_records;
drop policy if exists measurement_records_owner_update on public.measurement_records;
drop policy if exists measurement_values_owner_read on public.measurement_values;
drop policy if exists measurement_values_owner_insert on public.measurement_values;
drop policy if exists measurement_values_owner_update on public.measurement_values;
drop policy if exists measurement_notes_owner_read on public.measurement_notes;
drop policy if exists measurement_notes_owner_insert on public.measurement_notes;
drop policy if exists orders_customer_read on public.orders;
drop policy if exists orders_customer_insert on public.orders;
drop policy if exists orders_owner_update on public.orders;
drop policy if exists audit_logs_owner_read on public.audit_logs;
drop policy if exists audit_logs_owner_insert on public.audit_logs;
drop policy if exists customers_update on public.customers;
drop policy if exists measurement_profiles_admin_write on public.measurement_profiles;
drop policy if exists measurement_fields_admin_write on public.measurement_profile_fields;
drop policy if exists orders_customer_insert on public.orders;
drop policy if exists orders_admin_insert on public.orders;
drop policy if exists order_internal_notes_admin_insert on public.order_internal_notes;
drop policy if exists site_content_admin_write on public.site_content;

create policy profiles_select on public.profiles
  for select to authenticated
  using (auth_user_id = (select auth.uid()) or (select public.is_owner_admin()));
create policy profiles_insert on public.profiles
  for insert to authenticated
  with check (auth_user_id = (select auth.uid()) or (select public.is_owner_admin()));
create policy profiles_update on public.profiles
  for update to authenticated
  using (auth_user_id = (select auth.uid()) or (select public.is_owner_admin()))
  with check (auth_user_id = (select auth.uid()) or (select public.is_owner_admin()));

create policy customers_select on public.customers
  for select to authenticated
  using (id = (select public.customer_id_for_auth_user()) or (select public.is_owner_admin()));
create policy customers_insert on public.customers
  for insert to authenticated
  with check (
    (select public.is_owner_admin())
    or (
      source = 'online'
      and deleted_at is null
      and profile_id in (select p.id from public.profiles p where p.auth_user_id = (select auth.uid()))
    )
  );
create policy admin_roles_self_or_owner_read on public.admin_roles
  for select to authenticated
  using (
    profile_id in (select p.id from public.profiles p where p.auth_user_id = (select auth.uid()))
    or (select public.is_owner_admin())
  );

create policy measurement_profiles_read on public.measurement_profiles
  for select to authenticated
  using (active or (select public.is_owner_admin()));
create policy measurement_fields_read on public.measurement_profile_fields
  for select to authenticated
  using (
    exists (
      select 1 from public.measurement_profiles mp
      where mp.id = profile_id and (mp.active or (select public.is_owner_admin()))
    )
  );

create policy measurement_records_read on public.measurement_records
  for select to authenticated
  using (customer_id = (select public.customer_id_for_auth_user()) or (select public.is_owner_admin()));
create policy measurement_values_read on public.measurement_values
  for select to authenticated
  using (
    exists (
      select 1 from public.measurement_records mr
      where mr.id = record_id
        and (mr.customer_id = (select public.customer_id_for_auth_user()) or (select public.is_owner_admin()))
    )
  );
create policy measurement_notes_read on public.measurement_notes
  for select to authenticated
  using (
    (select public.is_owner_admin())
    or (
      customer_visible
      and exists (
      select 1 from public.measurement_records mr
      where mr.id = record_id
        and mr.customer_id = (select public.customer_id_for_auth_user())
      )
    )
  );

create policy product_categories_public_read on public.product_categories
  for select to anon, authenticated using (true);
create policy product_categories_admin_write on public.product_categories
  for all to authenticated using ((select public.is_owner_admin()))
  with check ((select public.is_owner_admin()));

insert into public.product_categories (name, slug)
values
  ('Native wear', 'native-wear'),
  ('Dresses', 'dresses'),
  ('Shirts & tops', 'shirts-tops'),
  ('Trousers', 'trousers'),
  ('Occasion wear', 'occasion-wear')
on conflict (slug) do nothing;

create policy collections_public_read on public.collections
  for select to anon, authenticated
  using (published or (select public.is_owner_admin()));
create policy collections_admin_write on public.collections
  for all to authenticated using ((select public.is_owner_admin()))
  with check ((select public.is_owner_admin()));

create policy products_public_read on public.products
  for select to anon, authenticated
  using (status = 'published' or (select public.is_owner_admin()));
create policy products_admin_write on public.products
  for all to authenticated using ((select public.is_owner_admin()))
  with check ((select public.is_owner_admin()));

create policy variants_public_read on public.product_variants
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and (p.status = 'published' or (select public.is_owner_admin()))
    )
  );
create policy variants_admin_write on public.product_variants
  for all to authenticated using ((select public.is_owner_admin()))
  with check ((select public.is_owner_admin()));

create policy product_images_public_read on public.product_images
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and (p.status = 'published' or (select public.is_owner_admin()))
    )
  );
create policy product_images_admin_write on public.product_images
  for all to authenticated using ((select public.is_owner_admin()))
  with check ((select public.is_owner_admin()));

create policy product_collections_public_read on public.product_collections
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      join public.collections c on c.id = collection_id
      where p.id = product_id
        and (p.status = 'published' or (select public.is_owner_admin()))
        and (c.published or (select public.is_owner_admin()))
    )
  );
create policy product_collections_admin_write on public.product_collections
  for all to authenticated using ((select public.is_owner_admin()))
  with check ((select public.is_owner_admin()));

create policy orders_customer_or_admin_read on public.orders
  for select to authenticated
  using (customer_id = (select public.customer_id_for_auth_user()) or (select public.is_owner_admin()));

create policy order_items_customer_or_admin_read on public.order_items
  for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (o.customer_id = (select public.customer_id_for_auth_user()) or (select public.is_owner_admin()))
    )
  );
create policy order_items_admin_write on public.order_items
  for all to authenticated using ((select public.is_owner_admin()))
  with check ((select public.is_owner_admin()));

create policy order_status_customer_or_admin_read on public.order_status_history
  for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (o.customer_id = (select public.customer_id_for_auth_user()) or (select public.is_owner_admin()))
    )
  );
create policy order_internal_notes_admin_read on public.order_internal_notes
  for select to authenticated using ((select public.is_owner_admin()));

create policy audit_logs_admin_read on public.audit_logs
  for select to authenticated using ((select public.is_owner_admin()));
create policy site_content_public_read on public.site_content
  for select to anon, authenticated using (published or (select public.is_owner_admin()));

insert into public.measurement_profiles (name, slug, default_unit, active)
values
  ('Shirts & tops', 'shirts-tops', 'cm', true),
  ('Trousers', 'trousers', 'cm', true),
  ('Dresses', 'dresses', 'cm', true),
  ('Native wear', 'native-wear', 'cm', true),
  ('Kaftan & senator', 'kaftan-senator', 'cm', true)
on conflict (slug) do nothing;

with field_seed(profile_slug, field_key, label, position) as (
  values
    ('shirts-tops', 'shoulder', 'Shoulder', 1),
    ('shirts-tops', 'chest', 'Chest', 2),
    ('shirts-tops', 'waist', 'Waist', 3),
    ('shirts-tops', 'sleeve', 'Sleeve length', 4),
    ('shirts-tops', 'armhole', 'Armhole', 5),
    ('shirts-tops', 'neck', 'Neck', 6),
    ('shirts-tops', 'shirt_length', 'Shirt length', 7),
    ('trousers', 'waist', 'Waist', 1),
    ('trousers', 'hip', 'Hip', 2),
    ('trousers', 'inseam', 'Inseam', 3),
    ('trousers', 'trouser_length', 'Trouser length', 4),
    ('trousers', 'thigh', 'Thigh', 5),
    ('trousers', 'knee', 'Knee', 6),
    ('trousers', 'ankle', 'Ankle', 7),
    ('dresses', 'shoulder', 'Shoulder', 1),
    ('dresses', 'bust', 'Bust', 2),
    ('dresses', 'waist', 'Waist', 3),
    ('dresses', 'hip', 'Hip', 4),
    ('dresses', 'sleeve', 'Sleeve length', 5),
    ('dresses', 'armhole', 'Armhole', 6),
    ('dresses', 'dress_length', 'Dress length', 7),
    ('native-wear', 'shoulder', 'Shoulder', 1),
    ('native-wear', 'chest', 'Chest', 2),
    ('native-wear', 'waist', 'Waist', 3),
    ('native-wear', 'hip', 'Hip', 4),
    ('native-wear', 'sleeve', 'Sleeve length', 5),
    ('native-wear', 'length', 'Garment length', 6),
    ('native-wear', 'neck', 'Neck', 7),
    ('kaftan-senator', 'shoulder', 'Shoulder', 1),
    ('kaftan-senator', 'chest', 'Chest', 2),
    ('kaftan-senator', 'neck', 'Neck', 3),
    ('kaftan-senator', 'sleeve', 'Sleeve length', 4),
    ('kaftan-senator', 'armhole', 'Armhole', 5),
    ('kaftan-senator', 'length', 'Garment length', 6)
)
insert into public.measurement_profile_fields (
  profile_id, key, label, position, required, min_value, max_value
)
select mp.id, seed.field_key, seed.label, seed.position, true, 1, 250
from field_seed seed
join public.measurement_profiles mp on mp.slug = seed.profile_slug
on conflict (profile_id, key) do nothing;

create or replace function public.audit_admin_mutation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id uuid;
  v_entity_id uuid;
begin
  select id into v_actor_id from public.profiles
  where auth_user_id = (select auth.uid());
  if tg_op = 'DELETE' then
    v_entity_id := old.id;
  else
    v_entity_id := new.id;
  end if;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (
    v_actor_id,
    lower(tg_table_name) || '.' || lower(tg_op),
    tg_table_name,
    v_entity_id,
    jsonb_build_object('operation', lower(tg_op))
  );
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists product_categories_audit on public.product_categories;
create trigger product_categories_audit
  after insert or update or delete on public.product_categories
  for each row execute function public.audit_admin_mutation();
drop trigger if exists products_audit on public.products;
create trigger products_audit
  after insert or update or delete on public.products
  for each row execute function public.audit_admin_mutation();
drop trigger if exists product_variants_audit on public.product_variants;
create trigger product_variants_audit
  after insert or update or delete on public.product_variants
  for each row execute function public.audit_admin_mutation();
drop trigger if exists product_images_audit on public.product_images;
create trigger product_images_audit
  after insert or update or delete on public.product_images
  for each row execute function public.audit_admin_mutation();

alter table public.orders
  add constraint orders_status_valid
  check (status in ('pending', 'confirmed', 'in_production', 'ready_for_dispatch', 'completed', 'cancelled', 'on_hold'))
  not valid;

create or replace function public.prevent_measurement_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'Measurement history is immutable; create a new version instead.';
end;
$$;

drop trigger if exists measurement_records_immutable on public.measurement_records;
create trigger measurement_records_immutable
  before update or delete on public.measurement_records
  for each row execute function public.prevent_measurement_mutation();

drop trigger if exists measurement_values_immutable on public.measurement_values;
create trigger measurement_values_immutable
  before update or delete on public.measurement_values
  for each row execute function public.prevent_measurement_mutation();

create or replace function public.create_measurement_version(
  p_customer_id uuid,
  p_profile_id uuid,
  p_unit text,
  p_measured_at date,
  p_source text,
  p_values jsonb,
  p_notes text default null,
  p_previous_record_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_record_id uuid;
  v_actor_id uuid;
  v_field record;
  v_value numeric;
begin
  if not (select public.is_owner_admin()) then
    raise exception 'Administrator access required.';
  end if;
  if p_unit not in ('cm', 'in') then
    raise exception 'Unit must be cm or in.';
  end if;
  if p_source not in ('in_store', 'customer_submission', 'import') then
    raise exception 'Unsupported measurement source.';
  end if;
  if p_values is null or jsonb_typeof(p_values) <> 'object' or p_values = '{}'::jsonb then
    raise exception 'Measurement values must be an object.';
  end if;

  select id into v_actor_id
  from public.profiles
  where auth_user_id = (select auth.uid());

  if not exists (
    select 1 from public.measurement_profiles
    where id = p_profile_id and active
  ) then
    raise exception 'Measurement profile is missing or inactive.';
  end if;
  if not exists (
    select 1 from public.customers
    where id = p_customer_id and deleted_at is null
  ) then
    raise exception 'Customer not found.';
  end if;
  if p_previous_record_id is not null and not exists (
    select 1 from public.measurement_records
    where id = p_previous_record_id
      and customer_id = p_customer_id
      and profile_id = p_profile_id
  ) then
    raise exception 'Previous version must belong to this customer and profile.';
  end if;

  for v_field in
    select f.id, f.key, f.required, f.min_value, f.max_value
    from public.measurement_profile_fields f
    where f.profile_id = p_profile_id
  loop
    if v_field.required and not (p_values ? v_field.id::text) then
      raise exception 'Missing required measurement: %', v_field.key;
    end if;
  end loop;

  for v_field in
    select f.id, f.key, f.min_value, f.max_value
    from public.measurement_profile_fields f
    where f.profile_id = p_profile_id
      and p_values ? f.id::text
  loop
    begin
      v_value := (p_values ->> v_field.id::text)::numeric;
    exception when others then
      raise exception 'Invalid numeric measurement: %', v_field.key;
    end;
    if v_value <= 0
      or (v_field.min_value is not null and v_value < v_field.min_value)
      or (v_field.max_value is not null and v_value > v_field.max_value) then
      raise exception 'Measurement is outside the allowed range: %', v_field.key;
    end if;
  end loop;

  if exists (
    select 1 from jsonb_object_keys(p_values) as supplied(key)
    where not exists (
      select 1 from public.measurement_profile_fields f
      where f.profile_id = p_profile_id and f.id::text = supplied.key
    )
  ) then
    raise exception 'One or more measurements do not belong to the selected profile.';
  end if;

  insert into public.measurement_records (
    customer_id, profile_id, unit, measured_at, source, status,
    previous_record_id, recorded_by
  ) values (
    p_customer_id, p_profile_id, p_unit, p_measured_at, p_source,
    'confirmed', p_previous_record_id, v_actor_id
  ) returning id into v_record_id;

  insert into public.measurement_values (record_id, field_id, value)
  select v_record_id, f.id, (p_values ->> f.id::text)::numeric
  from public.measurement_profile_fields f
  where f.profile_id = p_profile_id and p_values ? f.id::text;

  if p_notes is not null and length(trim(p_notes)) > 0 then
    insert into public.measurement_notes (record_id, author_id, note)
    values (v_record_id, v_actor_id, trim(p_notes));
  end if;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (
    v_actor_id, 'measurement.created', 'measurement_record', v_record_id,
    jsonb_build_object('customer_id', p_customer_id, 'profile_id', p_profile_id, 'previous_record_id', p_previous_record_id)
  );

  return v_record_id;
end;
$$;

revoke all on function public.create_measurement_version(uuid, uuid, text, date, text, jsonb, text, uuid) from public;
grant execute on function public.create_measurement_version(uuid, uuid, text, date, text, jsonb, text, uuid) to authenticated;

create or replace function public.create_manual_customer(
  p_full_name text,
  p_email text,
  p_phone text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_customer_id uuid;
  v_profile_id uuid;
  v_actor_id uuid;
begin
  if not (select public.is_owner_admin()) then
    raise exception 'Administrator access required.';
  end if;
  if length(trim(coalesce(p_full_name, ''))) < 2 then
    raise exception 'Enter the customer full name.';
  end if;
  if length(trim(coalesce(p_phone, ''))) < 7 then
    raise exception 'Enter a valid phone number.';
  end if;

  if exists (
    select 1 from public.profiles p
    join public.customers c on c.profile_id = p.id
    where regexp_replace(coalesce(p.phone, ''), '[^0-9]', '', 'g')
        = regexp_replace(trim(p_phone), '[^0-9]', '', 'g')
      and c.deleted_at is null
  ) then
    raise exception 'A customer with this phone number already exists.';
  end if;

  select id into v_actor_id
  from public.profiles
  where auth_user_id = (select auth.uid());

  insert into public.profiles (full_name, email, phone)
  values (
    trim(p_full_name),
    nullif(lower(trim(coalesce(p_email, ''))), ''),
    trim(p_phone)
  )
  returning id into v_profile_id;

  insert into public.customers (profile_id, customer_reference, source)
  values (
    v_profile_id,
    'SF-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
    'in_person'
  )
  returning id into v_customer_id;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (v_actor_id, 'customer.created', 'customer', v_customer_id, jsonb_build_object('source', 'in_person'));

  return v_customer_id;
end;
$$;

revoke all on function public.create_manual_customer(text, text, text) from public;
grant execute on function public.create_manual_customer(text, text, text) to authenticated;

create or replace function public.update_customer_contact(
  p_customer_id uuid,
  p_full_name text,
  p_email text,
  p_phone text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profile_id uuid;
  v_actor_id uuid;
begin
  if not (select public.is_owner_admin()) then
    raise exception 'Administrator access required.';
  end if;
  if length(trim(coalesce(p_full_name, ''))) < 2
    or length(trim(coalesce(p_phone, ''))) < 7 then
    raise exception 'Enter a valid full name and phone number.';
  end if;
  select profile_id into v_profile_id
  from public.customers
  where id = p_customer_id and deleted_at is null;
  if v_profile_id is null then
    raise exception 'Customer profile not found.';
  end if;
  if exists (
    select 1 from public.profiles p
    join public.customers c on c.profile_id = p.id
    where c.id <> p_customer_id
      and c.deleted_at is null
      and regexp_replace(coalesce(p.phone, ''), '[^0-9]', '', 'g')
        = regexp_replace(trim(p_phone), '[^0-9]', '', 'g')
  ) then
    raise exception 'A different customer already uses this phone number.';
  end if;

  select id into v_actor_id from public.profiles
  where auth_user_id = (select auth.uid());
  update public.profiles
  set full_name = trim(p_full_name),
      email = nullif(lower(trim(coalesce(p_email, ''))), ''),
      phone = trim(p_phone),
      updated_at = now()
  where id = v_profile_id;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (
    v_actor_id, 'customer.contact_updated', 'customer', p_customer_id,
    jsonb_build_object('profile_id', v_profile_id)
  );
end;
$$;

revoke all on function public.update_customer_contact(uuid, text, text, text) from public;
grant execute on function public.update_customer_contact(uuid, text, text, text) to authenticated;

create or replace function public.create_measurement_profile(
  p_name text,
  p_slug text,
  p_unit text,
  p_fields jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profile_id uuid;
  v_field jsonb;
  v_position integer := 0;
  v_key text;
  v_label text;
  v_min numeric;
  v_max numeric;
begin
  if not (select public.is_owner_admin()) then
    raise exception 'Administrator access required.';
  end if;
  if length(trim(coalesce(p_name, ''))) < 2 then
    raise exception 'Profile name must contain at least two characters.';
  end if;
  if p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then
    raise exception 'Use a lowercase, hyphen-separated profile slug.';
  end if;
  if p_unit not in ('cm', 'in') then
    raise exception 'Unit must be cm or in.';
  end if;
  if p_fields is null or jsonb_typeof(p_fields) <> 'array' or jsonb_array_length(p_fields) = 0 then
    raise exception 'Add at least one measurement field.';
  end if;

  insert into public.measurement_profiles (name, slug, default_unit, active)
  values (trim(p_name), p_slug, p_unit, true)
  returning id into v_profile_id;

  for v_field in select value from jsonb_array_elements(p_fields)
  loop
    v_key := lower(trim(v_field ->> 'key'));
    v_label := trim(v_field ->> 'label');
    v_min := nullif(v_field ->> 'min', '')::numeric;
    v_max := nullif(v_field ->> 'max', '')::numeric;
    if v_key !~ '^[a-z][a-z0-9_]*$' or length(v_label) < 2 then
      raise exception 'Each field needs a valid key and label.';
    end if;
    if v_min is not null and v_max is not null and v_min >= v_max then
      raise exception 'A field minimum must be lower than its maximum.';
    end if;
    insert into public.measurement_profile_fields (
      profile_id, key, label, position, required, min_value, max_value
    ) values (
      v_profile_id, v_key, v_label, v_position,
      coalesce((v_field ->> 'required')::boolean, false), v_min, v_max
    );
    v_position := v_position + 1;
  end loop;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  select p.id, 'measurement_profile.created', 'measurement_profile', v_profile_id,
    jsonb_build_object('name', trim(p_name), 'field_count', v_position)
  from public.profiles p
  where p.auth_user_id = (select auth.uid());

  return v_profile_id;
end;
$$;

revoke all on function public.create_measurement_profile(text, text, text, jsonb) from public;
grant execute on function public.create_measurement_profile(text, text, text, jsonb) to authenticated;

create or replace function public.set_measurement_profile_active(
  p_profile_id uuid,
  p_active boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id uuid;
begin
  if not (select public.is_owner_admin()) then
    raise exception 'Administrator access required.';
  end if;
  select id into v_actor_id from public.profiles
  where auth_user_id = (select auth.uid());
  update public.measurement_profiles set active = p_active
  where id = p_profile_id;
  if not found then
    raise exception 'Measurement profile not found.';
  end if;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (
    v_actor_id, 'measurement_profile.activation_changed', 'measurement_profile', p_profile_id,
    jsonb_build_object('active', p_active)
  );
end;
$$;

revoke all on function public.set_measurement_profile_active(uuid, boolean) from public;
grant execute on function public.set_measurement_profile_active(uuid, boolean) to authenticated;

create or replace function public.save_site_content(
  p_content_key text,
  p_content jsonb,
  p_published boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id uuid;
begin
  if not (select public.is_owner_admin()) then
    raise exception 'Administrator access required.';
  end if;
  if p_content_key not in ('home', 'about', 'contact', 'social') then
    raise exception 'Unsupported content section.';
  end if;
  if p_content is null or jsonb_typeof(p_content) <> 'object' then
    raise exception 'Content must be a JSON object.';
  end if;
  select id into v_actor_id from public.profiles
  where auth_user_id = (select auth.uid());

  insert into public.site_content (content_key, content, published, updated_by, updated_at)
  values (p_content_key, p_content, p_published, v_actor_id, now())
  on conflict (content_key) do update set
    content = excluded.content,
    published = excluded.published,
    updated_by = excluded.updated_by,
    updated_at = excluded.updated_at;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  select v_actor_id, 'site_content.updated', 'site_content', sc.id,
    jsonb_build_object('content_key', p_content_key, 'published', p_published)
  from public.site_content sc
  where sc.content_key = p_content_key;
end;
$$;

revoke all on function public.save_site_content(text, jsonb, boolean) from public;
grant execute on function public.save_site_content(text, jsonb, boolean) to authenticated;

create or replace function public.save_collection(
  p_collection_id uuid,
  p_name text,
  p_slug text,
  p_description text,
  p_published boolean,
  p_product_ids uuid[]
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_collection_id uuid;
  v_actor_id uuid;
begin
  if not (select public.is_owner_admin()) then
    raise exception 'Administrator access required.';
  end if;
  if length(trim(coalesce(p_name, ''))) < 2 then
    raise exception 'Collection name must contain at least two characters.';
  end if;
  if p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then
    raise exception 'Use a lowercase, hyphen-separated collection slug.';
  end if;
  if exists (
    select 1
    from unnest(coalesce(p_product_ids, array[]::uuid[])) supplied(id)
    left join public.products p on p.id = supplied.id
    where p.id is null
  ) then
    raise exception 'One or more selected products could not be found.';
  end if;

  select id into v_actor_id from public.profiles
  where auth_user_id = (select auth.uid());

  if p_collection_id is null then
    insert into public.collections (name, slug, description, published)
    values (trim(p_name), p_slug, nullif(trim(coalesce(p_description, '')), ''), p_published)
    returning id into v_collection_id;
  else
    update public.collections set
      name = trim(p_name),
      slug = p_slug,
      description = nullif(trim(coalesce(p_description, '')), ''),
      published = p_published
    where id = p_collection_id
    returning id into v_collection_id;
    if not found then
      raise exception 'Collection not found.';
    end if;
    delete from public.product_collections where collection_id = v_collection_id;
  end if;

  insert into public.product_collections (product_id, collection_id)
  select distinct supplied.id, v_collection_id
  from unnest(coalesce(p_product_ids, array[]::uuid[])) supplied(id);

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (
    v_actor_id,
    case when p_collection_id is null then 'collection.created' else 'collection.updated' end,
    'collection',
    v_collection_id,
    jsonb_build_object('product_count', coalesce(array_length(p_product_ids, 1), 0), 'published', p_published)
  );
  return v_collection_id;
end;
$$;

revoke all on function public.save_collection(uuid, text, text, text, boolean, uuid[]) from public;
grant execute on function public.save_collection(uuid, text, text, text, boolean, uuid[]) to authenticated;

create or replace function public.transition_order_status(
  p_order_id uuid,
  p_next_status text,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id uuid;
  v_current_status text;
  v_allowed boolean;
begin
  if not (select public.is_owner_admin()) then
    raise exception 'Administrator access required.';
  end if;

  select p.id into v_actor_id
  from public.profiles p
  where p.auth_user_id = (select auth.uid());

  select status into v_current_status
  from public.orders
  where id = p_order_id
  for update;
  if not found then
    raise exception 'Order not found.';
  end if;

  v_allowed := case v_current_status
    when 'pending' then p_next_status in ('confirmed', 'cancelled', 'on_hold')
    when 'confirmed' then p_next_status in ('in_production', 'cancelled', 'on_hold')
    when 'in_production' then p_next_status in ('ready_for_dispatch', 'cancelled', 'on_hold')
    when 'ready_for_dispatch' then p_next_status in ('completed', 'cancelled', 'on_hold')
    when 'on_hold' then p_next_status in ('pending', 'confirmed', 'in_production', 'cancelled')
    else false
  end;
  if not v_allowed then
    raise exception 'Invalid order status transition: % to %.', v_current_status, p_next_status;
  end if;

  update public.orders set status = p_next_status, updated_at = now()
  where id = p_order_id;

  insert into public.order_status_history (order_id, previous_status, next_status, changed_by, reason)
  values (p_order_id, v_current_status, p_next_status, v_actor_id, nullif(trim(p_reason), ''));

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (
    v_actor_id, 'order.status_changed', 'order', p_order_id,
    jsonb_build_object('previous_status', v_current_status, 'next_status', p_next_status)
  );
end;
$$;

revoke all on function public.transition_order_status(uuid, text, text) from public;
grant execute on function public.transition_order_status(uuid, text, text) to authenticated;

create or replace function public.create_admin_order(
  p_customer_id uuid,
  p_product_id uuid,
  p_variant_id uuid,
  p_quantity integer,
  p_measurement_record_id uuid,
  p_destination_country text,
  p_destination_state text,
  p_destination_city text,
  p_destination_postcode text,
  p_destination_address text,
  p_delivery_method text,
  p_customer_note text,
  p_item_note text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id uuid;
  v_order_id uuid;
  v_reference text;
  v_product_name text;
  v_unit_price numeric(12,2);
  v_variant_price numeric(12,2);
begin
  if not (select public.is_owner_admin()) then
    raise exception 'Administrator access required.';
  end if;
  if p_quantity is null or p_quantity < 1 or p_quantity > 100 then
    raise exception 'Quantity must be between 1 and 100.';
  end if;
  if not exists (
    select 1 from public.customers
    where id = p_customer_id and deleted_at is null
  ) then
    raise exception 'Customer not found.';
  end if;
  select name, base_price_ngn into v_product_name, v_unit_price
  from public.products
  where id = p_product_id and status = 'published';
  if not found then
    raise exception 'Published product not found.';
  end if;
  if p_variant_id is not null then
    select price_ngn into v_variant_price
    from public.product_variants
    where id = p_variant_id
      and product_id = p_product_id
      and available = true;
    if not found then
      raise exception 'Available variant not found for this product.';
    end if;
    v_unit_price := coalesce(v_variant_price, v_unit_price);
  end if;
  if p_measurement_record_id is not null and not exists (
    select 1 from public.measurement_records
    where id = p_measurement_record_id
      and customer_id = p_customer_id
      and status = 'confirmed'
  ) then
    raise exception 'Selected measurement record must be confirmed and belong to this customer.';
  end if;

  select id into v_actor_id from public.profiles
  where auth_user_id = (select auth.uid());
  v_reference := 'SF-' || to_char(now(), 'YYMMDD') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (
    customer_id, order_reference, status, measurement_record_id,
    destination_country, destination_state, destination_city,
    destination_postcode, destination_address, delivery_method,
    customer_note, subtotal_ngn
  ) values (
    p_customer_id, v_reference, 'pending', p_measurement_record_id,
    nullif(trim(coalesce(p_destination_country, '')), ''),
    nullif(trim(coalesce(p_destination_state, '')), ''),
    nullif(trim(coalesce(p_destination_city, '')), ''),
    nullif(trim(coalesce(p_destination_postcode, '')), ''),
    nullif(trim(coalesce(p_destination_address, '')), ''),
    nullif(trim(coalesce(p_delivery_method, '')), ''),
    nullif(trim(coalesce(p_customer_note, '')), ''),
    case when v_unit_price is null then null else v_unit_price * p_quantity end
  ) returning id into v_order_id;

  insert into public.order_items (
    order_id, product_id, variant_id, product_name, quantity,
    unit_price_ngn, customization
  ) values (
    v_order_id, p_product_id, p_variant_id, v_product_name, p_quantity,
    v_unit_price, jsonb_build_object('notes', nullif(trim(coalesce(p_item_note, '')), ''))
  );
  insert into public.order_status_history (order_id, previous_status, next_status, changed_by)
  values (v_order_id, null, 'pending', v_actor_id);
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (
    v_actor_id, 'order.created', 'order', v_order_id,
    jsonb_build_object('customer_id', p_customer_id, 'product_id', p_product_id)
  );

  return v_order_id;
end;
$$;

revoke all on function public.create_admin_order(uuid, uuid, uuid, integer, uuid, text, text, text, text, text, text, text, text) from public;
grant execute on function public.create_admin_order(uuid, uuid, uuid, integer, uuid, text, text, text, text, text, text, text, text) to authenticated;

create or replace function public.set_order_measurement_record(
  p_order_id uuid,
  p_measurement_record_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id uuid;
  v_customer_id uuid;
begin
  if not (select public.is_owner_admin()) then
    raise exception 'Administrator access required.';
  end if;
  select id into v_actor_id from public.profiles
  where auth_user_id = (select auth.uid());
  select customer_id into v_customer_id from public.orders where id = p_order_id;
  if not found then
    raise exception 'Order not found.';
  end if;
  if p_measurement_record_id is not null and not exists (
    select 1 from public.measurement_records
    where id = p_measurement_record_id
      and customer_id = v_customer_id
      and status = 'confirmed'
  ) then
    raise exception 'Measurement record must be confirmed and belong to this order customer.';
  end if;

  update public.orders
  set measurement_record_id = p_measurement_record_id, updated_at = now()
  where id = p_order_id;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (
    v_actor_id, 'order.measurement_record_updated', 'order', p_order_id,
    jsonb_build_object('measurement_record_id', p_measurement_record_id)
  );
end;
$$;

revoke all on function public.set_order_measurement_record(uuid, uuid) from public;
grant execute on function public.set_order_measurement_record(uuid, uuid) to authenticated;

create or replace function public.update_order_fulfillment(
  p_order_id uuid,
  p_country text,
  p_state text,
  p_city text,
  p_postcode text,
  p_address text,
  p_method text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id uuid;
begin
  if not (select public.is_owner_admin()) then
    raise exception 'Administrator access required.';
  end if;
  select id into v_actor_id from public.profiles
  where auth_user_id = (select auth.uid());

  update public.orders set
    destination_country = nullif(trim(p_country), ''),
    destination_state = nullif(trim(p_state), ''),
    destination_city = nullif(trim(p_city), ''),
    destination_postcode = nullif(trim(p_postcode), ''),
    destination_address = nullif(trim(p_address), ''),
    delivery_method = nullif(trim(p_method), ''),
    updated_at = now()
  where id = p_order_id;
  if not found then
    raise exception 'Order not found.';
  end if;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (
    v_actor_id, 'order.fulfillment_updated', 'order', p_order_id,
    jsonb_build_object('country', p_country, 'city', p_city, 'method', p_method)
  );
end;
$$;

revoke all on function public.update_order_fulfillment(uuid, text, text, text, text, text, text) from public;
grant execute on function public.update_order_fulfillment(uuid, text, text, text, text, text, text) to authenticated;

create or replace function public.add_order_internal_note(
  p_order_id uuid,
  p_note text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id uuid;
  v_note_id uuid;
begin
  if not (select public.is_owner_admin()) then
    raise exception 'Administrator access required.';
  end if;
  if length(trim(coalesce(p_note, ''))) < 1 then
    raise exception 'Note cannot be empty.';
  end if;
  select id into v_actor_id from public.profiles
  where auth_user_id = (select auth.uid());
  if not exists (select 1 from public.orders where id = p_order_id) then
    raise exception 'Order not found.';
  end if;

  insert into public.order_internal_notes (order_id, author_id, note)
  values (p_order_id, v_actor_id, trim(p_note))
  returning id into v_note_id;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id)
  values (v_actor_id, 'order.internal_note_added', 'order', p_order_id);
  return v_note_id;
end;
$$;

revoke all on function public.add_order_internal_note(uuid, text) from public;
grant execute on function public.add_order_internal_note(uuid, text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists product_images_admin_storage_insert on storage.objects;
drop policy if exists product_images_admin_storage_update on storage.objects;
drop policy if exists product_images_admin_storage_delete on storage.objects;
create policy product_images_admin_storage_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.is_owner_admin()));
create policy product_images_admin_storage_update on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and (select public.is_owner_admin()))
  with check (bucket_id = 'product-images' and (select public.is_owner_admin()));
create policy product_images_admin_storage_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and (select public.is_owner_admin()));
