# SALBA FITS project status

**Reviewed:** 20 December 2026
**Overall:** A polished public-site foundation and substantial owner-admin tooling are present in source. The project is **not yet a complete customer-facing commerce system**, and its Supabase integration has not been verified against a live project.

## How to read this review

- **Implemented in source** means the routes, UI, server actions, and/or database operations exist in the codebase.
- **Locally verified** means the local build, lint, type-check, or unit tests passed. It does not prove that Supabase is configured correctly or that a deployed database has the migrations.
- **UI-only / placeholder** means a screen or control is present but is not connected to a working customer workflow.

## Implemented

| Area | Status | Why it matters / references |
|---|---|---|
| Public brand site | **Implemented in source.** Home, About, Contact, catalogue, collection, and product-detail routes exist. Published homepage/About/Contact content and published product data are read from Supabase, with fallbacks where content is absent. | Provides the brand and browsing experience. See [home](../src/app/page.tsx), [About](../src/app/about/page.tsx), [Contact](../src/app/contact/page.tsx), [catalogue](../src/app/collections/page.tsx), and [public data access](../src/lib/catalogue/public-data.ts). |
| Owner-admin access | **Implemented in source.** Admin sign-in checks the owner-admin role; protected routes and server actions re-check authorization. Session refresh is handled by the Next.js proxy. | Restricts customer and operational data to admins. See [admin sign-in](../src/app/admin/login/actions.ts), [admin authorization](../src/lib/admin/auth.ts), and [proxy](../src/proxy.ts). |
| Customer and measurement operations | **Implemented in source.** Admins can search and create customers, update contact details, view customer/order history, and capture confirmed measurement versions. Measurement history is append-only in the database design. | Supports in-person tailoring operations and preserves past fit data. See [customer directory](../src/app/admin/(protected)/customers/page.tsx), [customer profile](../src/app/admin/(protected)/customers/[customerId]/page.tsx), and [measurement action](../src/app/admin/(protected)/customers/[customerId]/measurements/actions.ts). |
| Order operations | **Implemented in source for staff-assisted orders.** Admins can create an order, attach a confirmed measurement record, transition status, update delivery details, and add private notes. | Gives staff an operational work queue without requiring online payment. See [order list](../src/app/admin/(protected)/orders/page.tsx), [order creation](../src/app/admin/(protected)/orders/create-action.ts), and [order actions](../src/app/admin/(protected)/orders/actions.ts). |
| Catalogue administration | **Implemented in source.** Product and collection forms, publication state, product images, variants, variant availability, and collection-product association are present. | Enables staff to maintain public catalogue content. See [product actions](../src/app/admin/(protected)/products/actions.ts), [variant form](../src/app/admin/(protected)/products/variants-form.tsx), and [collection actions](../src/app/admin/(protected)/collections/actions.ts). |
| Brand content and tailoring settings | **Implemented in source.** Admins can edit home/About/contact/social content, create measurement profiles and fields, activate/deactivate profiles, and add product categories. | Lets staff maintain copy and tailoring inputs without changing application code. See [content editor](../src/app/admin/(protected)/content/page.tsx) and [settings actions](../src/app/admin/(protected)/settings/actions.ts). |
| Database foundation | **Authored, not live-verified.** Two SQL migrations define the schema, RLS policies, admin RPCs, audit logging, measurement immutability, product-image storage rules, and seed profiles/categories. | This is the security and persistence foundation, but source files alone do not prove the deployed project has these policies. See [initial schema](../supabase/migrations/202612190001_initial_schema.sql) and [admin security migration](../supabase/migrations/202612190002_admin_security.sql). |

## Partially implemented or unfinished

| Area | Current status | Gap / impact |
|---|---|---|
| Supabase integration | Client/server setup, migrations, auth, and database operations are implemented in source. **Live deployment state and RLS behavior are unverified.** | Until migrations are applied and tested with anonymous, customer, and admin accounts, do not treat authorization or admin workflows as production-proven. Setup steps are in [admin setup](./admin-setup.md). |
| Public brand content | Homepage, About, and Contact read published records. Social content is editable but is not consumed by a public page. Contact falls back to “Contact details coming soon.” | Some content fields can be saved without being visible, and the site still has placeholder contact information. The copy in the admin editor also incorrectly says existing pages still need wiring. |
| Product categories | Admins can add categories and select them for products. | There is no category edit, archive, or delete workflow; mistakes require database intervention. |
| Product availability | Variants can be marked available/unavailable. | There is no stock quantity, inventory reservation, or low-stock tracking. “Available” is only a boolean. |
| Measurement history review | Versions are listed and the latest values are displayed; a new version can be started from an earlier version. | Older version values are not presented in a dedicated read-only detail view, making historical comparison less convenient. |
| Admin lists | Customer search returns a bounded result set; the order list is limited to 100. | There is no pagination or bulk workflow, which will become limiting as records grow. |
| Documentation | Admin setup instructions are project-specific, but [README](../README.md) remains the generic Next.js starter README. | New developers and operators do not yet have a reliable project overview, architecture notes, or deployment runbook. |

## UI-only or placeholder work

- Customer registration and sign-in are **not connected** to Supabase: both forms use `action="#"` in [register](../src/app/auth/register/page.tsx) and [login](../src/app/auth/login/page.tsx).
- The [customer account page](../src/app/account/page.tsx) is a static landing screen; it does not read a session, profile, measurements, or orders.
- Product and made-to-measure calls to action lead to the registration page, so they do not yet create a customer enquiry or order.
- Public contact details are fallback copy until the admin publishes real business contact information.

## Missing features and known gaps

1. **Customer self-service:** functional registration/login, session handling, profile editing, read-only measurement history, and customer order tracking.
2. **Customer order intake:** cart or enquiry submission from the public product pages, with validation and a clear confirmation path. Currently, only an admin can create an order.
3. **Customer communications:** order acknowledgement, status updates, measurement reminders, and operational email delivery. No notification workflow is present.
4. **Commercial integrations:** no payment, refunds, tax/quote workflow, carrier rates, shipment tracking, or inventory quantity system. Online payment was intentionally outside the initial MVP scope; retain that boundary unless the business changes it.
5. **Production verification and operations:** no Supabase integration/RLS test suite, end-to-end browser tests, CI workflow, monitoring/alerting, backup/restore runbook, or documented release process was found.
6. **Policy and account lifecycle:** no customer data export/deletion workflow, privacy/terms pages, or admin-role management UI beyond the documented manual owner bootstrap.

## Prioritized roadmap

### P0 — Prove the existing foundation in a staging Supabase project

1. Apply both migrations to a dedicated staging project and confirm the migration history.
2. Configure the application’s public Supabase URL/key and bootstrap the intended owner-admin.
3. Exercise anonymous, ordinary customer, and owner-admin access for profiles, measurements, internal notes, orders, product storage, and admin RPCs. Verify that measurement updates create new versions and that customers cannot read another customer’s records.
4. Add automated integration tests for these RLS and RPC rules; retain the existing local checks as build gates.

**Why first:** Admin operations handle personal contact information, measurements, and internal notes. A passing local build cannot establish database access safety.

### P1 — Complete the customer journey without expanding payment scope

1. Connect registration and login to Supabase Auth, including validation, errors, sign-out, and recovery/verification flows.
2. Turn `/account` into a protected account area with profile details, customer-owned measurement history, and order status.
3. Add a public order/enquiry submission flow that creates a pending request and makes its state visible to staff and the customer. Keep payment manual/offline if that remains the MVP decision.

**Why next:** The current storefront directs customers to forms that do not submit; enabling a real enquiry path makes the public site operational.

### P2 — Close operational communication and fulfilment gaps

1. Send customer acknowledgement and order-status notifications, with delivery failure logging.
2. Formalize quotes, customer approval, and the transition from enquiry to confirmed order.
3. Add shipment/collection tracking fields and an auditable fulfilment workflow. Integrate a carrier only after delivery requirements are agreed.

**Why:** Staff can currently update status and delivery details, but no customer notification or shipment tracking completes the loop.

### P3 — Improve catalogue and admin scale

1. Add category edit/archive workflows and stock quantities if ready-to-wear inventory needs tracking.
2. Add pagination and better filters to customer and order lists; make historical measurement versions viewable without entering edit/create flows.
3. Add product/collection SEO metadata, sitemap/robots handling, and clear empty/error states for catalogue operations.

**Why:** These changes reduce manual work and improve catalogue discoverability as product and customer volume grows.

### P4 — Production readiness and trust

1. Replace the starter README; document local setup, staging/production configuration, migration policy, release/rollback, and support ownership.
2. Add privacy policy, terms, customer data export/deletion process, and a retention policy for sensitive measurements.
3. Add monitoring, error reporting, backup/restore drills, accessibility checks, and automated browser tests for core customer/admin journeys.

**Why:** These controls make the system supportable and trustworthy beyond a single-owner prototype.

## Current local verification

Most recently run successfully:

- `npm run typecheck`
- `npm run lint`
- `npm test` — 2 test files, 6 tests passed
- `npm run build` — production build completed

The unit tests cover measurement value validation and order status transitions. They do **not** test Supabase connectivity, migrations, RLS, authentication against a live project, payment, or browser workflows.
