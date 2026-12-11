# Outwin Frontend Operating Guide

## Project

Outwin is a single Next.js 15 App Router application (TypeScript 5, React 19). It has two
data domains:

- Marketing/CMS content is read from Sanity through `src/lib/sanity` and Sanity feature
  data/query modules.
- Studio bookings, availability, customers, pricing, invoices, payments, and staff access
  are stored in Supabase PostgreSQL and exposed through the booking/admin layers below.

The supported locales are `ar` and `en`; Arabic is the default and is the normal direction
for studio/admin surfaces.

## Non-Negotiable Architecture

Preserve this application flow for booking/admin behavior:

**Client -> Hook -> Action -> Service -> Supabase**

- **Client**: route composition lives in `src/app`; domain UI lives in
  `src` or `src`. Client components collect input and render state;
  they should not contain database/business rules.
- **Hook**: client hooks under `src` own React Query queries/mutations,
  loading/error state, toasts, and cache invalidation. Use stable domain query keys and
  invalidate related booking/calendar/invoice keys after mutations.
- **Action**: files under `src` are Server Actions (`"use server"`).
  They parse untrusted input, check environment prerequisites, authenticate/authorize when
  required, call services, map safe errors, and revalidate paths where needed.
- **Service**: `src/lib/supabase/services` contains Supabase reads/writes and small
  persistence operations. Keep catalog lookup, booking persistence, invoice derivation, and
  status/payment operations here rather than in components.
- **Supabase**: migrations in `supabase/migrations` define tables, constraints, RLS, and
  RPCs. RLS is the final authorization boundary even when a UI/action check also exists.

Existing exceptions must remain explicit:

- The public booking action is intentionally server-only and uses the service-role client
  because anonymous customers cannot satisfy authenticated RLS policies.
- Some existing admin read hooks use the browser Supabase client directly. Dashboard
  mutations must go through an authorized Action/Service boundary; do not add browser writes.
- Marketing routes may read Sanity directly on the server; this is separate from the
  booking data flow.

## Repository Map

- `src/app`: localized routes, layouts, invoice pages, and API route handlers.
- `src/features/studio`: public studio landing/booking UI, booking form, catalog data, and
  public booking action.
- `src`: public booking React Query hook.
- `src/features/studio-admin`: staff actions, hooks, booking/invoice/price UI.
- `src/components/studio`: dashboard shell, booking tables/cards/modals, calendar UI.
- `src/components/ui`: reusable shadcn-style primitives; keep them presentational.
- `src/lib/booking`: booking mappings, catalogs, availability-facing helpers, and the
  canonical requirements snapshot/summary logic.
- `src/lib/availability`: working-day, advance-notice, overlap, blocked-slot, and daily
  capacity rules.
- `src/lib/schemas`: Zod domain and input schemas. `src` is a common
  export point.
- `src/lib/supabase`: browser/SSR/service clients, database types, and services.
- `src/lib/studio-admin`: booking workflow/status, invoice, payment, and display helpers.
- `src/shared/providers`: `AppProvider`, `AuthProvider`, and the React Query provider.
- `src/i18n` and `src`: next-intl routing/configuration and `ar`/`en`
  message files.
- `supabase/migrations`: authoritative database schema, functions, grants, and policies.
- `__tests__`: Jest unit/contract/integration-style tests; `tests` contains
  Playwright browser/snapshot tests.

Use the `@/*` aliases from `tsconfig.json` (`@/features/*`, `@/lib/*`, `@/components/*`,
`@/shared/*`, etc.). ESLint forbids multi-level `../../` imports. Barrel files exist in
several feature/UI folders; preserve the local export pattern instead of adding duplicate
entry points.

## Booking Workflows

### Public booking

`src` uses React Hook Form with
`BookingFormSchema` and calls `useBooking()` from
`src`. The public action:

1. Parses with `BookingFormSchema` and checks required environment variables.
2. Uses the service-role Supabase client to load active bookings/blocked slots and validates
   advance notice, Friday closure, overlap, and the daily hour limit.
3. Resolves catalog keys and requires a valid package/session for non-outdoor client
   bookings; do not create a partial commercial booking.
4. For studio bookings, reads active `price_config` and computes pricing; outdoor bookings
   use the outdoor path. It then builds the canonical requirements snapshot, creates/finds
   the customer, and persists the booking.
5. Returns the booking number plus a server-derived summary. The success UI must use that
   payload, not only transient form state.

Script upload is a separate Server Action. It enforces a 10 MB limit and PDF/DOC/DOCX/TXT
types, then uploads to the `booking-scripts` Storage bucket through the service layer.

### Admin booking

The admin create action authenticates with `fetchUser()`/`fetchProfile()`, permits only
`studio_manager`, validates availability, then writes through the
booking service. `updateBookingAction` revalidates edit availability, relies on the SSR
client plus database RLS for access, merges the saved row, rebuilds `requirements_snapshot`,
and increments `requirements_version`. Unsaved client edits must never drive invoice
regeneration.

### Canonical requirements

`bookings.requirements_snapshot` is the preferred source for public summaries, booking
detail displays, and invoice derivation. `requirements_version` identifies the saved
version; `pricing_review_required`/`pricing_review_reason` flag unresolved current add-on
prices. Legacy rows without a snapshot remain readable through the fallback helpers in
`src/lib/booking/requirements-snapshot.ts`. Keep scalar booking columns for compatibility.

Package/session price is pinned in the snapshot at booking time. Add-ons use the current
active `price_config` price when an invoice is generated/refreshed. A missing active add-on
price stays visible as a non-billable review line; never silently invent a price or drop the
requirement. Fulfillment-visible selections (service/space/setup and included requirements)
may appear as zero-priced context lines and are not automatically charges.

### Admin detail and invoice

- `useBookingDetail` -> `fetchBookingDetailAction` -> booking detail service loads the
  booking, customer/status metadata, and latest booking invoice for the detail modal.
- `useInvoices` -> invoice actions -> `src/lib/supabase/services/invoices.service.ts`
  derives items, updates booking totals/review flags, persists the invoice header/items, and
  records `source_requirements_version`.
- Invoice preview (`src`) detects a stale draft by comparing
  booking and invoice requirement versions and refreshes it from the latest saved booking.
- Draft editing/status transitions and payment application use the existing Supabase RPCs
  (`save_draft_invoice`, `issue_invoice`, `update_invoice_status`,
  `apply_invoice_payment`, `void_and_reissue_invoice`) and their RLS/grants.

## Auth, Roles, and Database Access

`src/lib/supabase/client.ts` creates the browser client with the anon key. `server.ts` creates
the SSR client using request cookies; use it in Server Components/Actions/services. `service.ts`
and `admin.ts` use `SUPABASE_SERVICE_ROLE_KEY`, bypass RLS, and are server-only. Never import
either service-role client into a client component or a browser-reachable module.

`src/app/[locale]/layout.tsx` loads the current auth user/profile and supplies it through
`AppProvider`/`AuthProvider`. `src` and the
`src` redirect unauthenticated users and allow dashboard routes only for
`studio_manager` and `account_manager`. `studio_manager` owns dashboard mutations;
`account_manager` can read but cannot create, edit, delete, change statuses, record payments,
or refresh invoice drafts. Other roles, including `management`, cannot enter the dashboard.
The public `/studio` landing page and `/studio/booking` form remain public.
`src` contains a separate next-intl-only proxy implementation; inspect
both routing files before changing middleware behavior. Keep middleware beside `src`;
root-level middleware files are not loaded by this application's Next.js routing.

`src/lib/studio-admin/permissions.ts` defines the shared dashboard role checks. Server
mutations must authorize `studio_manager` before reaching a service. The dashboard permission
migration adds restrictive write policies and a write trigger that also protects writes from
SECURITY DEFINER RPCs; it allows both dashboard roles to read dashboard data. Apply the
migration before relying on these restrictions for direct database access. The server-only
public availability action uses the service-role client and returns only slots and daily
capacity summaries, preserving public booking without exposing private booking rows.
A Supabase query that
returns zero rows can mean RLS denial, so services must check for missing mutation results.

Use migrations for all schema/policy/RPC changes and update the matching Zod/database types.
`src/lib/supabase/database.types.ts` contains hand-maintained additions used by current
booking/invoice code; do not assume a schema change is complete until consumers compile.

Environment files are ignored (`.env*`). Only `NEXT_PUBLIC_*` values may be used by browser
code; keep `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, Sanity API/webhook secrets, and
revalidation tokens server-side. Booking actions check their required Supabase variables and
the revalidation/webhook routes verify bearer/signature secrets.

## Validation and UI Conventions

- Parse again at every Server Action boundary; actions accept `unknown` where input is
  client-controlled. Use cross-field Zod refinements for outdoor requirements, package /
  service requirements, editing/raw-media choices, and required confirmation fields.
- Keep availability rules in `src/lib/availability`; use the shared clock/rule helpers.
- Use React Query defaults from `QueryProvider` (1 minute stale time, 5 minute garbage
  collection, retries, no focus/mount refetch) unless a flow has a documented reason to
  differ.
- Preserve `next-intl` routing (`localePrefix: "always"`, locales `ar`/`en`, default `ar`).
  Use `useTranslations`/message files for translatable copy; preserve RTL/LTR behavior and
  the existing Arabic studio typography/layout.
- Follow the local mixed TS/JS style. Prettier is configured for two spaces, semicolons,
  single quotes, trailing commas, LF endings, and 100-column lines; avoid unrelated
  formatting churn. Do not add `any` in new TypeScript (ESLint errors on it).
- Keep route files thin and keep reusable UI in the existing UI/component layers. Do not
  duplicate catalog labels, price tables, status transitions, or invoice math in components.

## Commands

Defined scripts:

```bash
npm run dev
npm run build
npm run start
npm run lint
npm test
npm run test:watch
npm run test:coverage
npx playwright test
npx tsc --noEmit --incremental false
```

Playwright is configured for `tests/visual` and starts/reuses `npm run dev` at
`http://localhost:3000`. Jest uses jsdom, `jest.setup.js`, the `@/*` aliases, and excludes
visual tests. Run focused tests while iterating, then run typecheck, lint, Jest, and relevant
Playwright coverage before shipping. Existing documentation notes a known lint/config issue;
report failures accurately rather than weakening rules or changing configuration for an
unrelated task.

## Standard Task Workflow

1. Read this guide and `specs/006-booking-requirements-sync/plan.md` when the task touches
   booking/invoice requirements.
2. Locate the owning layer and search for an existing implementation/query key/service before
   adding code.
3. Preserve the Client -> Hook -> Action -> Service -> Supabase boundaries and existing RLS.
4. Add or update focused tests for business rules and contracts; keep UI changes covered by
   the relevant visual test when applicable.
5. Run proportional validation and inspect `git diff`/`git status` before handoff.

## Git and AGENTS.md Safety

Preserve unrelated user changes. Do not reset, checkout, delete, or rewrite files outside the
requested scope. Do not commit unless explicitly asked. Change this file only when a durable
architecture, security, dependency, performance, or workflow rule changes; do not turn it into
a feature changelog. Every new rule must be verifiable in the current repository.
