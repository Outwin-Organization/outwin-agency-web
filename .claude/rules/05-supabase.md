# Supabase Data Layer

The booking/auth/invoicing system is built on Supabase — **unrelated to the Sanity marketing-site
data flow**. Don't assume one when working in the other.

## Supabase Clients

### Browser Client: `src/lib/supabase/client.ts`

For client-side components.

### Server Client: `src/lib/supabase/server.ts`

Cookie-bound, for server components and server actions.

### Service Client: `src/lib/supabase/service.ts`

`createServiceClient()` — **use only for trusted server contexts** that must bypass RLS:

- Example: the cron route (`src/app/api/cron/expire-bookings`)
- **Never use in regular routes or client code**

## Data Services

Location: `src/lib/supabase/services/**`

Query functions per entity:

- `auth/user` — user and profile operations
- `booking` — booking CRUD
- `studio_manegares` — studio manager operations (note typo in directory name)
- `account_manegares` — account manager operations (note typo in directory name)

## Schemas

Location: `src/lib/schemas/*.schema.ts`

Zod schemas for validation:

- `booking`, `invoice`, `payments`
- `crew`, `slots`, `reports`
- `audit_log`, `whatsapp_log`
- Input schemas: `src/lib/schemas/inputs/*.schema.ts`

## Migrations

Location: `supabase/migrations/`

Schema and RPC functions backing the Zod types.

**Check here first for business logic** — it's often implemented as Postgres functions:

- Example: `20260708030000_expire_overdue_bookings_cron.sql` contains all booking expiration
  logic (not in the route handler)

## Dependencies

- `@supabase/ssr`
- `@supabase/supabase-js`
- `@fullcalendar/*`
- `next-intl`

## Studio Admin Helpers

Location: `src/lib/studio-admin/`

Presentation-layer mapping helpers (not data access):

- Payment status labels
- Booking status labels
- Space labels
- WhatsApp message formatting

Used by dashboard components/pages.
