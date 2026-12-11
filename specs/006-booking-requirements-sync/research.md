# Research: Booking Requirements Sync

## Decision 1: Store a normalized booking-owned requirements snapshot on `bookings`

**Decision**: Add `requirements_snapshot` plus `requirements_version` on `bookings` and treat that snapshot as the canonical source for summary, modal, and invoice derivation when present.

**Rationale**: The current system splits booking meaning across form-only state, scalar booking fields, and invoice derivation heuristics. A booking-owned snapshot preserves the exact commercial request at submission time and gives all downstream surfaces one stable source.

**Alternatives considered**:
- Recompute requirements separately in every surface: rejected because it preserves drift and duplicate logic.
- Create a separate booking requirements table: rejected because the feature only needs one booking-scoped payload and version metadata, not a new relational subsystem.

## Decision 2: Keep existing scalar booking fields for backward compatibility

**Decision**: Preserve current scalar booking columns such as `service_type`, `setup_type`, `session_key`, `session_price`, and `custom_*` fields while adding the new snapshot.

**Rationale**: Existing UI, hooks, and invoice logic already consume those fields. Keeping them avoids a breaking migration and enables legacy fallback while the new snapshot becomes the preferred source.

**Alternatives considered**:
- Replace scalar columns entirely with JSON-only storage: rejected because it would expand scope and break current consumers.
- Backfill every historical booking immediately: rejected because the spec explicitly allows compatibility handling instead of forced backfill.

## Decision 3: Pin package price at booking time, but read add-on prices at invoice refresh time

**Decision**: Save the selected package/session price in the booking snapshot at submission time, and continue reading current active add-on prices from `price_config` when generating or refreshing invoice items.

**Rationale**: This matches clarified business rules: the booked package should not change later, but add-ons remain subject to current pricing at billing time.

**Alternatives considered**:
- Freeze all prices at booking time: rejected because it contradicts clarified add-on behavior.
- Always use current prices for everything: rejected because it would make invoices diverge from the booked package promise.

## Decision 4: Flag missing active add-on prices instead of silently billing or dropping them

**Decision**: If a saved booking add-on has no valid current active price during invoice generation/refresh, do not generate its invoice line automatically and set booking/invoice review flags for operational follow-up.

**Rationale**: Silent fallback would create billing ambiguity. Review flags keep the invoice truthful and make the missing-price condition visible.

**Alternatives considered**:
- Reuse the last known add-on price: rejected because it invents a billing rule not approved by the spec.
- Drop the add-on without any signal: rejected because operations would lose visibility into an incomplete invoice.

## Decision 5: Use the latest saved booking version when refreshing invoices

**Decision**: Allow admins to edit saved booking requirements and increment `requirements_version`; invoice refresh must derive from the latest saved booking version and record which version the invoice used.

**Rationale**: This preserves the admin correction workflow and makes invoice derivation auditable.

**Alternatives considered**:
- Lock booking requirements after submission: rejected because the clarified workflow allows admin edits.
- Keep invoices forever tied to the initial version: rejected because it conflicts with the approved refresh behavior.

## Decision 6: Build customer-facing summary data on the server from the saved booking snapshot

**Decision**: Return a summary payload derived from the persisted booking snapshot after booking creation and use that payload in the booking success state.

**Rationale**: The current success UI reads directly from local form state, which is not the same as the final saved booking source. Returning server-derived summary data guarantees the customer sees what was actually saved.

**Alternatives considered**:
- Keep summary rendering purely client-side from form values: rejected because it does not enforce saved-data consistency.
- Refetch the full booking immediately after creation: rejected because returning the summary in the action response is simpler and avoids an extra fetch.

## Decision 7: Block booking submission when a selected service has no valid package

**Decision**: Treat package availability as a booking-time validation rule. If a customer selects a service but no valid package/session is available for that service, the flow must stop submission and show a clear explanation instead of creating a partial booking.

**Rationale**: The clarified specification requires the booking request to remain commercially complete at submission time. Creating a booking without a valid package would break the source-of-truth model before downstream summary, modal, or invoice flows even begin.

**Alternatives considered**:
- Allow submission and let admins complete the package later: rejected because it undermines the requirement that the booking form submission is the commercial source of truth.
- Hide the service dynamically without an explicit validation rule: rejected because availability can change and still needs a deterministic submission-time guard.

## Decision 8: Separate fulfillment visibility from invoice eligibility with one explicit rule

**Decision**: Requirements that matter operationally but are not billable remain visible in booking summaries and invoice context notes, but only become invoice line items when explicitly marked billable by the derivation rules.

**Rationale**: The feature needs one consistent interpretation for items that affect studio preparation but should not create customer charges. This avoids drift between booking review and invoice generation.

**Alternatives considered**:
- Always turn visible requirements into invoice lines: rejected because it would over-bill descriptive or included selections.
- Hide non-billable operational requirements from invoice-related views entirely: rejected because operations still need the context during billing review.
