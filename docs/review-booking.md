I want this implementation to be a Feature Audit and Completion, not a full rewrite.

The booking workflow already exists and is mostly implemented.

Your goal is to review the entire workflow from end to end, identify missing scenarios, UX gaps, edge cases, inconsistencies, and incomplete implementation, then complete them while preserving the existing architecture.

Do NOT redesign the backend architecture.
Do NOT rewrite working business logic.
Do NOT change the booking availability algorithm unless explicitly required below.

## Scope

Review the complete booking lifecycle from the moment a customer submits the booking form until the booking is completed.

The expected workflow is:

1. Customer fills the booking form.
2. Booking is successfully created.
3. Customer immediately sees a success screen containing:
   - Booking number
   - Booking summary
   - A WhatsApp button
4. WhatsApp opens with a prefilled booking summary including the booking number.
5. Booking appears immediately inside the Admin Dashboard.
6. Admin contacts the customer.
7. Admin generates (or updates) the booking invoice.
8. Invoice is initially:
   - Under Review
   - Unpaid
9. Admin sends the invoice to the customer through WhatsApp.
10. Customer pays a 50% deposit.
11. Admin changes the workflow status.
12. Payment status automatically becomes Partially Paid.
13. Updated invoice is sent again reflecting the new payment status.
14. Customer arrives at the studio.
15. After the session finishes, Admin changes booking status to Completed.
16. Payment status automatically becomes Fully Paid.
17. The same invoice is updated (never replaced) and becomes the historical invoice for that booking.

## Booking Rules

Do NOT redesign booking scheduling.

Preserve the existing booking logic whenever possible.

Only apply these business rules:

- Display time using a 12-hour format with AM/PM instead of 24-hour format.
- Studio working days:
  - Saturday through Thursday
  - Friday unavailable.
- Working hours:
  - 8:00 AM
  - 12:00 AM (midnight)
- Studio bookings (Studio and Cyclorama independently) cannot exceed 8 booked hours per day.
- Existing availability logic should remain intact unless required to enforce these limits.

## UI Scope

Redesign ONLY the booking form UI.

Requirements:

- Keep the current branding.
- Keep the existing color palette.
- Keep the same design language.
- Improve spacing, hierarchy, responsiveness, and usability.
- Do not redesign unrelated pages.
- Do not redesign dashboard architecture.

## Review Requirements

Audit the implementation for:

- Missing edge cases
- Missing validation
- Missing loading states
- Missing empty states
- Error handling
- UX inconsistencies
- Missing booking transitions
- Missing invoice transitions
- Broken links
- Duplicate functionality
- Accessibility issues
- Mobile responsiveness

Implement only improvements that are justified by the audit.

## Constraints

- Booking remains the source of truth.
- One booking owns exactly one invoice.
- Never create duplicate invoices.
- Never introduce breaking database changes unless absolutely necessary.
- Prefer incremental improvements over rewrites.

At the end provide:

- Audit findings
- Missing scenarios discovered
- Improvements implemented
- Scenarios intentionally left unchanged
- Validation performed