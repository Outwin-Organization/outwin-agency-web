# Feature Specification: Booking-Centric Order & Invoice Workflow

**Feature Branch**: `002-booking-invoice-workflow`

**Created**: 2026-07-28

**Status**: Draft

**Input**: User description: "docs\booking-centric-order-invoice-workflow.md"

## Clarifications

### Session 2026-07-28

- Q: Should generated invoices keep rendering live booking data after sending/download, or preserve a finalized snapshot? -> A: Invoices always render live booking data, even after sending or download.
- Q: How many invoices can a booking have? -> A: One invoice record per booking lifecycle; later generation updates the same invoice ID.
- Q: Where should final service price and payment amounts be owned? -> A: Pricing and payment amounts are booking-owned and invoices render them from the booking.
- Q: Should admin edits to booking schedule and resources be checked against availability before saving? -> A: Revalidate scheduling and resource availability before saving relevant admin edits.
- Q: Where should invoice company identity come from? -> A: Use a central editable configuration file as the single source of truth, not Sanity.
- Q: Does this feature need historical booking or invoice backfill? -> A: No. It applies only to newly created bookings and invoices.
- Q: How should booking details handle future fields? -> A: Dynamically render booking model fields in the modal and invoice so future fields appear without UI changes.
- Q: Are time-based acceptance targets required? -> A: No. Functional validation is sufficient.
- Q: How should implementation approach Supabase schema changes? -> A: Inspect the existing database schema through Supabase MCP before implementation, reuse existing tables/relationships/columns, and avoid duplicate schema objects.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Manage Booking Lifecycle from Booking Details (Priority: P1)

As a Studio Admin, I can open a booking and manage the customer's complete lifecycle from one booking details modal, including review, edits, cancellation, contact, invoice generation, and lifecycle status changes.

**Why this priority**: This makes the booking the operational source of truth and removes the need for administrators to switch between separate order, payment, and invoice workflows.

**Independent Test**: Can be fully tested by opening an existing booking, reviewing all submitted customer details with readable labels, changing its workflow state, editing booking details, cancelling it with a reason, and confirming every action remains available from the booking modal.

**Acceptance Scenarios**:

1. **Given** a submitted booking with customer, booking, service, equipment, and notes data, **When** an administrator opens the booking details modal, **Then** the modal shows the complete booking using human-readable names rather than internal identifiers.
2. **Given** an administrator is viewing a booking details modal, **When** they enable edit mode, **Then** all editable booking fields can be modified and the save action is visible only while editing.
3. **Given** an administrator changes a booking to Cancelled, **When** the status change is selected, **Then** the cancellation reason input appears and the booking cannot be cancelled without a reason.
4. **Given** a booking is active for any length of time, **When** no administrator manually expires it, **Then** the booking remains active and is not expired automatically.

---

### User Story 2 - Use One Unified Booking and Payment Workflow (Priority: P2)

As a Studio Admin, I can select one workflow state for the booking and have the payment state follow automatically, so payment progress stays consistent with the booking lifecycle.

**Why this priority**: It prevents contradictory booking and payment combinations and simplifies administrative decisions.

**Independent Test**: Can be tested by selecting each allowed booking workflow state and verifying that the payment state changes to the mapped value without independent payment selection.

**Acceptance Scenarios**:

1. **Given** an administrator is managing a booking, **When** they select Pending, **Then** the booking is marked Pending and payment is marked Unpaid.
2. **Given** an administrator is managing a booking, **When** they select Under Review, **Then** the booking is marked Under Review and payment is marked Unpaid.
3. **Given** an administrator is managing a booking, **When** they select Confirmed, **Then** the booking is marked Confirmed and payment is marked Partially Paid.
4. **Given** an administrator is managing a booking, **When** they select Completed, **Then** the booking is marked Completed and payment is marked Paid.
5. **Given** an administrator is managing a booking, **When** they select Cancelled, **Then** the booking is marked Cancelled and payment is marked Refunded.
6. **Given** an administrator is managing a booking, **When** they select Expired, **Then** the booking is marked Expired and payment is marked Standalone.

---

### User Story 3 - Generate and Preview Invoices from Booking Data (Priority: P3)

As a Studio Admin, I can generate a professional invoice from a booking, preview it through one consistent invoice experience, download it, and send it to the customer.

**Why this priority**: It turns invoices into a representation of the booking instead of a separate source of duplicated business data.

**Independent Test**: Can be tested by generating an invoice from a booking after entering pricing, opening the same invoice from both the booking modal and invoice list, and confirming both previews show the same booking-derived content.

**Acceptance Scenarios**:

1. **Given** a booking is ready for invoice generation, **When** the administrator enters the service price and generates an invoice, **Then** the invoice is created from the current booking details and the preview opens.
2. **Given** an invoice exists for a booking, **When** the administrator generates or opens the invoice from either the booking modal or invoice list, **Then** the existing invoice record is reused, the same invoice ID is preserved, and the same preview page and template are used.
3. **Given** a booking's details, pricing, or payment status change after invoice generation, sending, or download, **When** the related invoice is opened again, **Then** the same invoice ID reflects the current booking-owned information.
4. **Given** an invoice preview is open, **When** the administrator chooses download or send through WhatsApp, **Then** the invoice can be downloaded as a PDF or shared to the customer's phone number.

### Edge Cases

- If a booking references a space, service, setup, or equipment item that is no longer available or renamed, the modal and invoice must still display the best available human-readable label.
- If a booking has optional fields left blank, the booking modal and invoice must omit or clearly mark those fields without showing internal placeholders.
- If a customer's phone number is missing or invalid, WhatsApp actions must be unavailable or clearly blocked without preventing other booking actions.
- If invoice pricing is incomplete, invoice generation must be blocked until required pricing fields are provided.
- If an administrator edits booking date, time, space, setup, or duration to a conflicting or unavailable selection, saving must be blocked until the conflict is resolved.
- If an administrator attempts to change payment status independently from booking status, the action must be unavailable.
- If an invoice is opened after booking cancellation, completion, pricing changes, payment changes, or booking detail changes, the same invoice record must reflect the latest booking-owned information.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST make the booking details modal the primary place for administrators to view and manage a booking.
- **FR-002**: The booking details modal MUST dynamically render displayable booking model fields, including current customer, contact, resource, schedule, requirement, equipment, notes, pricing, and future booking fields, without relying on a hardcoded UI field list.
- **FR-003**: The system MUST display human-readable names for booking-related selections instead of internal identifiers.
- **FR-004**: Administrators MUST be able to enter an edit mode from the booking details modal.
- **FR-005**: While edit mode is active, administrators MUST be able to modify every editable booking field.
- **FR-006**: The save changes action MUST only be visible while the booking details modal is in edit mode.
- **FR-006a**: When administrators edit booking date, time, space, setup, or duration, the system MUST revalidate scheduling and resource availability before saving changes.
- **FR-006b**: The system MUST block saving edited booking schedule or resource selections that conflict with availability rules until the administrator resolves the conflict.
- **FR-007**: The system MUST replace separate booking status and payment status controls with one unified workflow selector.
- **FR-008**: The unified workflow selector MUST enforce these mappings: Pending to Unpaid, Under Review to Unpaid, Confirmed to Partially Paid, Completed to Paid, Cancelled to Refunded, and Expired to Standalone.
- **FR-009**: Administrators MUST NOT be able to select payment status independently from booking workflow status.
- **FR-010**: The booking details modal MUST provide a manual cancel booking action.
- **FR-011**: The cancellation reason field MUST appear only when the booking status becomes Cancelled.
- **FR-012**: The system MUST require a cancellation reason before a booking can be saved as Cancelled.
- **FR-013**: Bookings MUST NOT expire automatically because of elapsed time or timeout rules.
- **FR-014**: The Expired booking status MUST only be applied manually by an administrator.
- **FR-015**: The booking details modal MUST provide quick actions to contact the customer, edit the booking, save changes while editing, and generate an invoice.
- **FR-016**: The contact customer action MUST open a WhatsApp conversation using the customer's phone number when a valid phone number is available.
- **FR-017**: Invoice generation MUST originate from a booking and use the booking as the source of truth for booking-owned business information.
- **FR-018**: Before issuing an invoice, the administrator MUST provide the final service price on the booking so invoice totals can be calculated from booking-owned pricing.
- **FR-018a**: Each booking MUST own exactly one invoice for its full lifecycle; invoice generation for a booking MUST create the invoice only if none exists, otherwise reuse and update the existing invoice record in place while preserving the same invoice ID.
- **FR-018b**: The system MUST NOT create replacement invoices, duplicate invoices, inactive superseded invoices, or invoice-version records for the same booking.
- **FR-018c**: Completing a booking MUST move the same invoice into completed/history views through status or list filtering only; completion MUST NOT create a new invoice or change the invoice ID.
- **FR-019**: The invoice MUST include company information from the central invoice company configuration file, customer information, dynamically rendered booking details, and booking-owned pricing values, including discount, total, deposit required, and remaining balance.
- **FR-020**: Invoice details that duplicate booking-owned business information, including pricing and payment amounts, MUST be rendered from the booking rather than maintained independently on the invoice.
- **FR-021**: Booking detail, pricing, and payment-status updates MUST be reflected on the existing invoice for that booking whenever the updated information is booking-owned, including after the invoice has been generated, sent, downloaded, or completed.
- **FR-022**: The system MUST use one invoice preview experience and template regardless of whether the invoice is opened from the booking modal or invoice list.
- **FR-023**: After invoice generation, administrators MUST be able to preview the invoice, download it as a PDF, and send it to the customer through WhatsApp.
- **FR-024**: First invoice generation for a booking MUST set or preserve the workflow state as Under Review with payment status Unpaid unless the booking is already in a later valid state.
- **FR-025**: After the customer pays the required deposit, administrators MUST be able to mark the booking Confirmed, which automatically marks payment Partially Paid.
- **FR-026**: After the studio session is completed and payment is settled, administrators MUST be able to mark the booking Completed, which automatically marks payment Paid.
- **FR-027**: The feature MUST target newly created bookings and invoices; historical backfill, migration, or compatibility work is not required.

### Key Entities

- **Booking**: The central record for the customer's studio request and lifecycle, including customer details, selected space, selected services, booking date and time, requirements, notes, workflow status, cancellation details, pricing, payment amounts, availability-valid scheduling/resource selections, and dynamically renderable booking model fields.
- **Workflow Status**: The single administrator-selected lifecycle state for a booking; it determines the corresponding payment state.
- **Payment Status**: The derived payment progress value associated with a booking workflow state.
- **Invoice**: A customer-facing representation of booking, pricing, deposit, and balance information; each booking owns exactly one invoice record for its full lifecycle, the invoice references that booking, always renders current booking-owned business data, and is never replaced by inactive superseded versions.
- **Customer**: The person or organization requesting the booking, including name, phone, email, and optional organization details.
- **Pricing Summary**: Booking-owned pricing information entered or reviewed by the administrator, including base price, discount, total, required deposit, and remaining balance.
- **Invoice Company Configuration**: Central editable configuration file containing company name, logo, tax number, commercial registration, address, contact information, website, email, and WhatsApp values used on invoices.

## Success Criteria *(mandatory)*

### Functional Outcomes

- **SC-001**: Administrators can complete the primary lifecycle tasks for a booking from one modal during functional acceptance testing.
- **SC-002**: 100% of valid booking workflow status changes automatically produce the mapped payment status without separate administrator input.
- **SC-003**: 100% of invoice previews opened from booking details, invoice lists, and completed/history views use the same invoice ID, content layout, and booking-derived information.
- **SC-004**: No booking has more than one invoice record after repeated invoice generation, pricing updates, payment changes, booking completion, or history-list access.
- **SC-005**: Tested bookings with complete customer phone information allow the administrator to start a WhatsApp customer contact or invoice-sharing action in one action.
- **SC-006**: Manual cancellation and manual expiration are the only paths that move a booking into Cancelled or Expired states in acceptance testing.
- **SC-007**: Functional acceptance testing confirms reviewing, editing, invoicing, and updating a booking succeeds without navigating away from the booking management flow.

## Assumptions

- Studio Admin is the primary user for this feature.
- Existing customer-facing booking submission remains in place; this feature focuses on the administrative lifecycle after submission.
- This feature applies only to newly created bookings and invoices; historical invoice or booking backfill/migration is intentionally out of scope, but new workflow behavior must not create additional inactive invoices for a booking.
- Pricing details are administrator-entered and stored on the booking before invoice issue unless already available on the booking.
- Deposit required is 50% of the final total unless an existing business rule defines a different deposit amount.
- Company invoice identity details for Outwin Studio are loaded from a central editable configuration file and are not sourced from Sanity.
- The implementation phase must inspect the existing Supabase schema through Supabase MCP before schema or data-access changes, reuse existing tables, relationships, and columns whenever possible, and avoid duplicate schema objects.
