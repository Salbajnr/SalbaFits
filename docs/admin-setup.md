# SALBA FITS administration setup

## Required configuration

The admin portal requires a Supabase project. Create a local environment file from the example and supply the project's public URL and anon/publishable key:

```powershell
Copy-Item .env.example .env.local
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`, then restart the Next.js development server. Do not put a service-role key in the browser or in a `NEXT_PUBLIC_` variable. The current admin operations use the signed-in user's session and database RLS; no service-role key is required.

## Apply database migrations

Install the Supabase CLI if it is not already available, authenticate, link the project, and apply reviewed migrations:

```powershell
supabase login
supabase link --project-ref <your-project-ref>
supabase db push
```

The project migrations are in `supabase/migrations`. The initial schema defines the base tables; the following admin security migration enables RLS across application tables, protects admin operations, creates atomic measurement and order RPCs, seeds default measurement profiles, and configures the public product image bucket.

Never edit a migration that has already been applied to a shared environment. Add a new timestamped migration for subsequent schema changes.

## Create the initial owner-admin

1. Create the owner's Auth user in **Supabase Dashboard → Authentication → Users** and complete email verification.
2. In **SQL Editor**, run the following after replacing the email and display name. Run it only for the verified owner account.

```sql
with owner_user as (
  select id, email
  from auth.users
  where lower(email) = lower('owner@example.com')
    and email_confirmed_at is not null
),
owner_profile as (
  insert into public.profiles (auth_user_id, full_name, email)
  select id, 'SALBA FITS Owner', email
  from owner_user
  on conflict (auth_user_id) do update
    set full_name = excluded.full_name,
        email = excluded.email
  returning id
)
insert into public.admin_roles (profile_id, role)
select id, 'owner_admin'
from owner_profile
on conflict (profile_id, role) do update
  set revoked_at = null;
```

3. Open `/admin/login` and sign in with that Auth account.

The application deliberately has no public or self-service admin role assignment. Do not run this bootstrap for a customer account.

## Admin capabilities

- **Overview:** live customer/order counts and recent orders.
- **Customers:** search by name, phone, email, or customer reference; create in-person customer records; update contact details; view order and measurement history.
- **Measurements:** create a confirmed measurement record or a new version; changes are stored as immutable versions and admin notes remain private.
- **Orders:** search/filter, create assisted orders, inspect order items and customer details, attach a confirmed measurement version, transition statuses, update fulfillment details, and add private internal notes.
- **Products:** create/edit/archive, set NGN pricing and publication state, manage size/colour variants and availability, and upload/remove product imagery.
- **Collections:** create/edit, associate products, and publish/draft.
- **Brand content:** manage homepage, about, contact, and social content; published content is consumed by the corresponding public pages.
- **Settings:** create/deactivate measurement profiles and manage catalogue categories. Existing profile definitions should be deactivated rather than repurposed after measurements exist.

The first release is intentionally owner-admin only. There is no customer-facing order submission implementation in this admin milestone, and no payment or carrier integration.

## Verification

```powershell
npm run typecheck
npm run lint
npm run build
```

Application integration and RLS behavior must also be tested against a dedicated Supabase test project with separate anonymous, customer, and owner-admin accounts. The checks above do not prove remote RLS policies are correctly applied; verify that migrations were pushed and run the cross-account policy tests before launch.
