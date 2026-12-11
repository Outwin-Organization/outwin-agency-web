# Feature Specification: Booking Workflow Feature Audit and Completion

**Feature Branch**: `N/A - Spec Kit branch hook not configured`

**Created**: 2026-07-29

**Status**: Draft

**Input**: User description: "docs\\review-booking.md"

## Clarifications

### Session 2026-07-29

- Q: When a booking is cancelled after a 50% deposit, what should the required workflow/payment outcome be? -> A: Cancelled after deposit becomes Refund, requires a cancellation reason, keeps the same invoice attached, and uses manual admin refund handling only.
- Q: How should cancellation payment status behave before and after deposit? -> A: Cancelled before payment stays Unpaid; cancelled after deposit becomes Refund, with admin-managed refund handling and no automatic refund processing.
- Q: If an admin edits booking price after a deposit was recorded, how should payment and invoice totals behave? -> A: Preserve the recorded deposit, update the same invoice totals, and recalculate the remaining balance from the new price.
- Q: Should admins be allowed to mark a booking Completed before a 50% deposit transition exists? -> A: Admins may mark a booking Completed directly when full payment is recorded; payment status becomes Paid/fully paid.
- Q: Can admins complete a booking without a prior deposit step? -> A: Admins may mark a booking Completed directly when full payment is recorded; payment status becomes Paid/fully paid.
- Q: How should an existing `expired` booking status be handled during this audit/completion feature? -> A: Expired remains a supported booking workflow status for current and historical business use.
- Q: Should Expired remain part of the booking workflow? -> A: Expired remains a supported booking workflow status for current and historical business use.
- Q: What additional implementation directive was provided after planning? -> A: The audit must inventory current lifecycles, states, validation, UI components, server actions, hooks, and services before implementation.
- Q: How should technical error details be handled when user-facing errors are friendly Arabic messages? -> A: Server logs should retain technical details for debugging while user-facing responses remain sanitized.
- Q: What must be documented if a database migration becomes unavoidable? -> A: The migration rationale, existing data impact, and rollback strategy must be documented.
- Q: What invoice UX should replace Generate Invoice? -> A: Opening an invoice auto-creates it if missing or reuses it if present; UI exposes View Invoice, Download PDF, and WhatsApp actions.
- Q: How strictly must one invoice per booking be enforced? -> A: The one-invoice rule requires database-level uniqueness/concurrency protection if the audit proves the current schema cannot guarantee it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Complete Customer Booking Submission (Priority: P1)

A customer completes the booking form and immediately receives clear confirmation that the booking was created, including the booking number, booking summary, and a WhatsApp action containing the booking details.

**Why this priority**: The booking submission and confirmation moment is the highest-value customer-facing flow; without it, customers cannot reliably complete the booking journey or contact the studio with the correct reference.

**Independent Test**: Can be fully tested by submitting a valid booking form and verifying the success screen, booking number, summary details, and prefilled WhatsApp message without entering the admin workflow.

**Acceptance Scenarios**:

1. **Given** a customer enters valid booking details during available working time, **When** they submit the booking form, **Then** the booking is created and the customer sees a success screen with the booking number and booking summary.
2. **Given** a booking was created successfully, **When** the customer selects the WhatsApp action, **Then** WhatsApp opens with a prefilled message that includes the booking number and relevant booking summary.
3. **Given** a customer selects a Friday or a time outside studio working rules, **When** they attempt to submit the booking, **Then** the form prevents or rejects the booking with a clear message.

---

### User Story 2 - Admin Sees and Processes New Booking (Priority: P1)

An admin sees newly submitted bookings immediately in the dashboard, contacts the customer, and opens the single invoice owned by that booking.

**Why this priority**: The admin workflow is the operational handoff from customer submission to payment collection; missing visibility or duplicate invoices creates business risk.

**Independent Test**: Can be fully tested by creating a booking, opening the admin dashboard, confirming the booking is visible, and opening the booking invoice while verifying the invoice is created if missing, reused if present, and remains attached to the booking.

**Acceptance Scenarios**:

1. **Given** a customer has created a booking, **When** an admin opens the dashboard, **Then** the booking appears without requiring manual data repair or duplicate entry.
2. **Given** a booking has no invoice yet, **When** an admin opens the invoice, **Then** the booking owns exactly one invoice with review and unpaid statuses.
3. **Given** a booking already owns an invoice, **When** an admin updates invoice-related details, **Then** the existing invoice is updated rather than replaced.

---

### User Story 3 - Payment and Status Progress Through Lifecycle (Priority: P1)

An admin advances the booking through deposit, session completion, and final payment states, with invoice payment status updated consistently and reflected in the same historical invoice.

**Why this priority**: Correct status transitions are required to track payment collection, customer communication, and the final business record for each booking.

**Independent Test**: Can be fully tested by moving a booking from under review to deposit received and then completed, verifying payment status changes and invoice updates at each step.

**Acceptance Scenarios**:

1. **Given** an invoice is under review and unpaid, **When** the customer pays a 50% deposit and the admin changes the workflow status accordingly, **Then** the payment status becomes partially paid.
2. **Given** the payment status has changed, **When** the admin sends the invoice again through WhatsApp, **Then** the customer receives an updated invoice reflecting the current payment status.
3. **Given** the customer session has finished and full payment is recorded, **When** the admin marks the booking completed, **Then** the payment status becomes fully paid and the same invoice becomes the historical invoice for that booking.

---

### User Story 4 - Booking Form Usability Improvement (Priority: P2)

A customer uses an improved booking form that preserves the existing brand, colors, and design language while improving spacing, hierarchy, responsiveness, and usability.

**Why this priority**: The form is the primary customer entry point; usability improvements increase successful submissions while preserving brand continuity.

**Independent Test**: Can be tested by comparing the booking form on mobile and desktop against the current branding and verifying users can complete all required fields without layout, spacing, or clarity issues.

**Acceptance Scenarios**:

1. **Given** a customer opens the booking form on a mobile device, **When** they review and complete the form, **Then** all fields, labels, actions, validation messages, and loading states are visible and usable without overlap.
2. **Given** the booking form is updated, **When** the page is reviewed visually, **Then** the current branding, color palette, and design language are preserved.

---

### User Story 5 - Audit and Complete Missing Workflow Gaps (Priority: P2)

An admin or stakeholder receives a completed audit of the booking lifecycle that identifies missing scenarios, UX gaps, edge cases, inconsistencies, incomplete implementation, and the improvements made.

**Why this priority**: The request is specifically an audit and completion effort, so stakeholders need clear evidence of what was reviewed, fixed, and intentionally left unchanged.

**Independent Test**: Can be tested by reviewing the delivered audit report and verifying that each covered workflow stage has findings, implemented improvements, unchanged areas, and validation evidence.

**Acceptance Scenarios**:

1. **Given** the feature audit is complete, **When** the stakeholder reviews the final report, **Then** it includes audit findings, missing scenarios discovered, improvements implemented, scenarios intentionally left unchanged, and validation performed.
2. **Given** a finding is included in the audit, **When** the stakeholder reviews the corresponding implementation, **Then** the implemented change is justified by the audit scope and does not represent an unrelated rewrite.
3. **Given** the implementation has not changed yet, **When** the audit begins, **Then** the current workflow is traced and documented exactly as implemented before any architecture or code changes are made.

### Edge Cases

- Double booking-form submissions must not create duplicate bookings or duplicate invoices.
- Refreshing after submit, using the browser back button, or closing the page after successful booking must not hide the booking from admin workflows or create duplicate submissions.
- Booking attempts on Friday are unavailable.
- Booking attempts outside 8:00 AM through 12:00 AM are unavailable.
- Studio and Cyclorama bookings are tracked independently for daily booked-hour limits.
- A Studio or Cyclorama daily booking total cannot exceed 8 booked hours.
- Simultaneous bookings and availability race conditions must be audited and handled so resource limits remain correct.
- Time is displayed in 12-hour AM/PM format wherever booking time is user-facing.
- Repeated invoice open attempts for the same booking must update or reuse the existing invoice.
- Price edits after invoice creation must update the same invoice.
- Price edits after deposit must preserve the recorded deposit, update the same invoice totals, and recalculate the remaining balance.
- Booking edits after invoice creation must keep the booking and its single invoice consistent.
- Booking cancellation before payment must set payment status to Unpaid; booking cancellation after deposit must set payment status to Refund, require a cancellation reason, keep the same invoice attached, and leave refund handling as an admin-managed manual process.
- Booking completion may occur without a prior deposit step when full payment is recorded, such as walk-in bookings paid in full.
- Expired bookings must remain supported as part of the booking workflow for current and historical business use.
- Status changes that imply deposit or completion must keep payment status and invoice status consistent.
- WhatsApp links must include a usable booking or invoice summary and must not open with missing booking numbers.
- Missing WhatsApp numbers must be handled with clear admin-facing feedback rather than broken links.
- Loading, empty, and error states must be present for booking submission, booking dashboard visibility, invoice opening, invoice update, and WhatsApp handoff.
- Network failures, unexpected server failures, and validation failures must return friendly Arabic messages without exposing implementation details.
- Mobile layouts must not hide required fields, actions, validation messages, or booking summaries.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST audit the complete booking lifecycle from customer form submission through booking completion.
- **FR-002**: The system MUST preserve existing booking workflow architecture and working business logic unless a change is required to satisfy the audited booking lifecycle.
- **FR-003**: The system MUST preserve the existing booking availability algorithm except where needed to enforce the stated booking rules.
- **FR-004**: The system MUST display user-facing booking times in 12-hour AM/PM format.
- **FR-005**: The system MUST make Friday unavailable for studio bookings.
- **FR-006**: The system MUST allow bookings only within the studio working window of 8:00 AM through 12:00 AM.
- **FR-007**: The system MUST prevent Studio bookings from exceeding 8 booked hours per day.
- **FR-008**: The system MUST prevent Cyclorama bookings from exceeding 8 booked hours per day independently from Studio bookings.
- **FR-009**: The booking form MUST be improved for spacing, visual hierarchy, responsiveness, validation clarity, loading states, and usability.
- **FR-010**: The booking form redesign MUST preserve current branding, color palette, and design language.
- **FR-011**: The system MUST show a booking success screen immediately after successful customer submission.
- **FR-012**: The booking success screen MUST include the booking number, booking summary, and a WhatsApp action.
- **FR-013**: The WhatsApp booking action MUST open with a prefilled booking summary that includes the booking number.
- **FR-014**: New bookings MUST appear in the admin dashboard without requiring duplicate manual entry.
- **FR-015**: Admin users MUST be able to contact customers from the booking workflow using the available customer contact details.
- **FR-016**: Admin users MUST be able to open a booking invoice; if no invoice exists, the system MUST create it automatically.
- **FR-017**: Admin users MUST be able to open and update the booking-owned invoice when one already exists, reusing the same invoice record.
- **FR-018**: Each booking MUST own exactly one invoice, including under simultaneous admin actions.
- **FR-019**: The system MUST NOT create duplicate invoices for the same booking; if the audit proves application-level reuse cannot guarantee this under concurrency, a narrowly justified database-level uniqueness constraint or equivalent protection MUST be added.
- **FR-020**: A newly created booking invoice MUST initially be under review and unpaid.
- **FR-021**: Admin users MUST be able to send the invoice to the customer through WhatsApp.
- **FR-022**: When a 50% deposit workflow transition is recorded, the payment status MUST become partially paid.
- **FR-023**: After deposit status changes, the same invoice MUST be updated to reflect the new payment status.
- **FR-024**: When an admin marks a booking completed after the session, the payment status MUST become fully paid.
- **FR-025**: The same invoice MUST remain the historical invoice for the booking after completion.
- **FR-026**: The audit MUST identify missing edge cases, validation gaps, loading states, empty states, error handling, UX inconsistencies, booking transitions, invoice transitions, broken links, duplicate functionality, accessibility issues, and mobile responsiveness issues.
- **FR-027**: Implemented improvements MUST be limited to issues justified by the audit.
- **FR-028**: The system MUST avoid breaking database changes unless they are required to complete the audited workflow.
- **FR-029**: Booking data MUST remain the source of truth for the workflow.
- **FR-030**: The final delivery MUST include audit findings, missing scenarios discovered, improvements implemented, scenarios intentionally left unchanged, and validation performed.
- **FR-031**: Before code changes begin, the system implementation MUST be traced end to end and documented exactly as it exists today, including the current booking lifecycle, invoice lifecycle, workflow states, validation behavior, UI components, server actions, hooks, and services.
- **FR-032**: The audit MUST compare the current implementation with this specification and classify every requirement as Already implemented, Partially implemented, Missing, Incorrect implementation, or UX improvement only.
- **FR-033**: The audit MUST be produced before any architectural changes are made.
- **FR-034**: Existing components, hooks, services, server actions, queries, and UI MUST be reused unless the audit proves they are incorrect for the required workflow.
- **FR-035**: The system MUST avoid duplicate implementations and parallel workflows.
- **FR-036**: Payment status MUST be derived from booking workflow status and MUST NOT be managed through an independent payment workflow.
- **FR-037**: Invalid booking workflow transitions MUST be prevented with clear feedback.
- **FR-038**: Cancellation before payment MUST set payment status to Unpaid; cancellation after deposit MUST set payment status to Refund, require a cancellation reason, keep the same invoice attached, and leave refund handling as an admin-managed manual process.
- **FR-039**: Price edits after deposit MUST preserve the recorded deposit, update the same invoice totals, and recalculate the remaining balance.
- **FR-040**: Booking completion MUST be allowed without a prior deposit step when full payment is recorded, and completion MUST set payment status to fully paid.
- **FR-041**: Expired booking records MUST remain readable and Expired MUST remain a supported booking workflow status for current and historical business use.
- **FR-042**: Client, server, and database validation MUST be audited for consistency.
- **FR-043**: User-facing validation and failure messages MUST be friendly Arabic messages.
- **FR-044**: User-facing errors MUST NOT expose stack traces, Supabase errors, database errors, Zod errors, runtime exceptions, or configuration errors; technical details SHOULD remain available in server logs for debugging.
- **FR-045**: Database migrations MUST be avoided unless the audit proves the current schema cannot support the required workflow, including the exact-one-invoice concurrency guarantee; any required migration MUST document the rationale, existing data impact, and rollback strategy.
- **FR-046**: Completed booking history MUST be a filtered view of completed bookings using the same booking-owned invoice, not a duplicate or replacement invoice workflow.

### Key Entities *(include if feature involves data)*

- **Booking**: The source-of-truth record for customer booking details, selected booking type, scheduled date and time, duration, customer contact information, workflow status, and lifecycle completion.
- **Invoice**: The single booking-owned financial record that tracks review state, payment status, amount summary, customer-facing invoice details, WhatsApp handoff, and historical record after completion.
- **Payment Status**: The payment progress state derived from booking lifecycle transitions, including unpaid, partially paid, and fully paid.
- **Expired Booking**: A supported booking workflow state for bookings that expire and for historical business review.
- **Admin User**: The studio operator who reviews new bookings, contacts customers, opens or updates invoices, records workflow transitions, and completes bookings.
- **Customer**: The person submitting the booking form, receiving booking confirmation, opening WhatsApp communication, receiving invoice updates, paying deposit, and attending the session.
- **Booking Audit Report**: The delivery artifact that records reviewed scenarios, findings, completed improvements, intentionally unchanged areas, and validation evidence.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of successful booking submissions show a success screen with booking number, booking summary, and WhatsApp action.
- **SC-002**: 100% of WhatsApp booking messages generated from the success screen include the booking number and core booking summary.
- **SC-003**: 100% of newly created bookings are visible to admins in the dashboard during the validation workflow.
- **SC-004**: 0 duplicate invoices are created during repeated or simultaneous invoice open/update attempts for the same booking.
- **SC-005**: 100% of validated deposit transitions set payment status to partially paid and update the same invoice.
- **SC-006**: 100% of validated completed booking transitions set payment status to fully paid and preserve the same invoice as the historical record.
- **SC-007**: Booking attempts that violate Friday, working-hours, or daily booked-hour rules are blocked with clear user-facing feedback in all tested cases.
- **SC-008**: The redesigned booking form remains usable without overlapping content or hidden required controls across tested mobile and desktop viewport sizes.
- **SC-009**: The final audit report covers every requested audit category and clearly separates implemented improvements from intentionally unchanged scenarios.
- **SC-010**: The implementation completes the audited workflow without a full rewrite, backend architecture redesign, or unrelated page redesign.
- **SC-011**: 100% of requirements in this specification are classified in the audit before implementation changes begin.
- **SC-012**: 100% of tested user-facing validation and failure paths show friendly Arabic messages without exposing implementation errors.
- **SC-013**: 0 active workflow tests require an independent payment workflow separate from booking workflow status.
- **SC-014**: 0 database migrations are introduced unless the audit report documents why the current schema cannot support a required workflow, the expected existing data impact, and a rollback strategy.

## Assumptions

- The audit targets the existing booking workflow rather than a new workflow.
- Existing authentication, dashboard access, booking persistence, invoice persistence, and WhatsApp handoff mechanisms remain in use unless the audit proves a targeted change is required.
- The booking form is the only page approved for visual redesign; other pages may receive scoped fixes for states, validation, consistency, or workflow completion without visual redesign.
- Studio and Cyclorama are separate bookable resources for the 8 booked-hours-per-day limit.
- "12:00 AM" means midnight at the end of the working day, allowing the last valid booking period to end by midnight.
- A 50% deposit is the trigger for partially paid status; completion with full payment recorded is the trigger for fully paid status and does not require a prior partial-payment transition.
- Cancelled bookings after deposit use a Refund payment status for manual admin tracking only; the system does not perform automatic refund processing.
- Completed booking history uses the same booking-owned invoice and does not create invoice versions, inactive copies, or replacement invoices.
- The final audit report can be delivered as a project document or implementation summary as long as it contains: existing workflow discovered, audit findings, missing scenarios, validation issues, UI improvements, workflow improvements, components reused, components modified, components intentionally left unchanged, database changes if any, tests added, manual validation performed, and remaining recommendations.