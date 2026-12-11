# Implementation Audit: Booking-Centric Order & Invoice Workflow

## Supabase MCP Schema Inspection

- Status: Completed.
- Project ref: `cxgddhscbsfbgrwrvouy`.
- Inspection dates: 2026-07-28 and 2026-07-29.
- Tool: Supabase MCP `list_tables` on schema `public` with verbose column and relationship output, plus targeted duplicate invoice SQL.

## Reused Tables And Relationships

- `public.bookings` is the booking source of truth and links to `customers`, `booking_statuses`, `invoices`, `payments`, assignments, WhatsApp logs, and internal messages.
- `public.invoices` links to `bookings`, `customers`, `invoice_items`, `invoice_history`, `payments`, and WhatsApp logs.
- `public.invoice_items` links invoice line items to `invoices.id`.
- `public.payments` links to `invoices`, `bookings`, `payment_methods`, and `profiles`.
- `public.booking_statuses` contains 6 workflow rows.
- `public.payment_statuses` contains 5 rows after the workflow status addition, including `standalone`.

## Current Live Schema Findings

- `bookings` has booking-owned pricing/payment total columns: `base_price`, `discount_amount`, `total_amount`, `deposit_required`, `amount_paid`, and `balance_due`.
- `invoices` currently still has a legacy `is_active` column in production, but the updated application code no longer filters by it or writes it for invoice generation.
- Live data contains one historical duplicate booking invoice set: booking `069c42ba-07ff-4c49-a27b-29b9575c3d15` has invoice IDs `150fadac-1940-4d10-acd2-c7319fda807f` and `4db4d458-5528-4c03-84fa-77edd411735f`.
- Because duplicate rows already exist, the generated migration now uses an explicit preflight exception before adding a unique booking invoice index instead of silently merging, deactivating, or overwriting invoice records.

## Migration Created

Created `supabase/migrations/20260728000000_booking_centric_order_invoice_workflow.sql` with MCP-confirmed changes:

- Adds booking-owned pricing/payment columns with non-negative and calculation constraints.
- Requires implementation to stop creating duplicate or inactive superseded invoices for newly generated booking invoices.
- Enforces one invoice record per booking only after a duplicate preflight check passes.
- Seeds or updates `payment_statuses.status_key = 'standalone'`.
- Replaces automatic expiration RPC behavior with a no-op function that logs `disabled` and returns `0`.

## Supabase Advisory

Supabase MCP returned a critical RLS advisory: row-level security is disabled on `public.time_slots`, `public.setups`, and `public.services`. The advisory remediation SQL was not applied because enabling RLS without policies can block existing application access.

```sql
ALTER TABLE public.time_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.setups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
```