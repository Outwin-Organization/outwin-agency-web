# Studio catalog identity

Apply `supabase/migrations/20261013000000_booking_catalog_identity.sql` before deploying
the matching frontend. The application reads the new `services.service_key` and booking
reference columns. The migration has been validated locally; it has not been applied to
the hosted database by this change.

## Sources of names

- Physical spaces, service categories, and setups keep their own catalog rows. Bookings
  reference `space_types.id`, `services.id`, and `setups.id` through foreign keys.
- Billable packages and add-ons use editable `price_config` names. Package selections
  reference `price_config.id` on bookings; add-on snapshots and generated invoice items
  also carry that identifier. Stable keys remain for legacy compatibility and package rules.
- Booking reads resolve catalog names in batches and overlay display labels on a copy of
  the saved requirements. They do not rewrite the saved commercial prices.

Space and service categories cannot be represented by one package price row: each can
have several differently priced packages. Renaming a category therefore belongs to its
catalog, while renaming a package or add-on belongs to the existing dashboard price editor.

## Existing data and invoices

The migration resolves old identifiers by UUID, stable key, or an unambiguous exact name.
Ambiguous/unrecognized old values retain their existing fallback display instead of being
assigned to a guessed catalog row. Resolvable space identifiers are normalized for the
existing availability queries, and outdoor bookings retain the `outdoor` sentinel.
Existing overlap constraints remain enforced during normalization.

New bookings obtain package/rental prices on the server from active `price_config` rows.
Invoices retain the booked package price and use current active add-on prices. Missing
add-on prices remain visible as non-billable review requirements.

Catalog renames and current add-on price changes increment affected booking requirement
versions. The existing authorized draft refresh then regenerates invoice labels/items.
Package price-only edits do not invalidate pinned booking prices. Issued invoice items
are never relabeled or repriced; only existing drafts receive invoice item reference backfill.

## Validation

Focused Jest coverage includes edited labels across public choices, confirmation, dashboard
reads, and invoice generation; forged client prices; unavailable packages; photographer
rentals; legacy names; pinned prices; zero-price packages; and manual booking base charges.
The SQL migration was also executed twice against local PostgreSQL using PGlite, checking
reference constraints, outdoor compatibility, draft invalidation, and issued invoice preservation.
