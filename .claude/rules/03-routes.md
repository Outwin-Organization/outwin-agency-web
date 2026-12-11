# Route Groups

Current layout in the working tree after the uncommitted route-group rename:

## `(main)` — Public Marketing Site

- About, blogs, clients, contact, portfolio, projects, services
- `(main)/studio` — **marketing landing/booking-request page** for the physical studio
  - This is NOT the Sanity Studio admin

## `(dashboard)/studio/*` — Booking Studio Admin Panel

- Dashboard, bookings, calendar, customers, invoices, reports, settings
- Guarded server-side (see Authentication section)

## `(auth)` — Authentication

- `(auth)/login`
- `(auth)/register`
- Supabase-backed, wired to `src/lib/auth/hooks/useLogin.ts` / `useRegister.ts`

## Standalone Routes

### Invoice Preview: `src/app/invoices/[id]/preview`

Chrome-less invoice preview/print route deliberately kept **outside** the `(dashboard)` group
(no sidebar/topbar).

### Cron Endpoint: `src/app/api/cron/expire-bookings`

- Vercel Cron target (`vercel.json`, every 15 min)
- Authenticates via `CRON_SECRET` bearer token
- Calls `expire_overdue_bookings()` Postgres RPC
- All expiration logic lives in the SQL function
  (`supabase/migrations/20260708030000_expire_overdue_bookings_cron.sql`), not in the route
