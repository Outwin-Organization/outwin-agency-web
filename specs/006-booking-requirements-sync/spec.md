# Feature Specification: Booking Requirements Sync

**Feature Branch**: `[006-booking-requirements-sync]`

**Created**: 2026-08-26

**Status**: Draft

**Input**: User description: "الان العميل يختار خدمات الحجز ويختار متطلبات الحجو ويرسل طلبه ثم نطلع له فاتورة وفيها بنود هذه المتطلبات وتكون ايضا في مودال الحجز الخاص بحجزه نريد التكامل بين متطلبات فورم الحجز ومودال الحجز والفاتورة كلهم نف الخدمات المشتفة من الفورم"

## Clarifications

### Session 2026-08-26

- Q: How should booking prices behave if the price table changes after the customer submits the booking? → A: Package price is fixed at booking submission time, while add-on prices use the current price at invoice generation or refresh time.
- Q: How should invoice refresh behave when a saved booking add-on no longer has a valid current active price? → A: Show that add-on as a zero-priced invoice line for visibility, and flag the booking or invoice for operational review.
- Q: If admins edit saved booking requirements later, which version should the invoice use? → A: Admins may edit booking requirements, and the invoice must update from the latest saved booking version when refreshed.
- Q: If admins have unsaved booking requirement edits in the modal, how should invoice opening behave? → A: The system must require admins to save the booking first before opening or refreshing the invoice.
- Q: What should the customer-facing booking summary show after submission? → A: Show the selected requirement details with the estimated booked prices captured at submission time.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Submit a booking with complete requirements (Priority: P1)

A customer selects the booking service, package, setup, and any requirement options in the booking form, then submits one request that preserves the exact commercial details needed for fulfillment and billing.

**Why this priority**: The booking form is the source where the commercial request starts; if these details are incomplete or inconsistent here, every downstream surface becomes unreliable.

**Independent Test**: Can be fully tested by submitting a booking that includes service, package, setup, and additional requirements, then verifying that the saved booking retains every selected requirement and its commercial meaning.

**Acceptance Scenarios**:

1. **Given** a customer selects a service and one of its valid packages, **When** the booking is submitted, **Then** the booking stores the selected service and package as the primary commercial choice.
2. **Given** a customer selects a setup and additional requirement options in the form, **When** the booking is submitted, **Then** the booking stores each selected requirement as part of the same request without losing labels, codes, or pricing references.
3. **Given** a customer changes any requirement before submitting, **When** the booking is submitted, **Then** only the final selected requirements are saved in the booking.
4. **Given** the booking is successfully submitted, **When** the customer views the booking summary, **Then** the summary shows the selected requirement details and the estimated booked prices captured at submission time.
5. **Given** a customer selects a service but no valid package is available for that service, **When** the customer attempts to continue the booking, **Then** the system prevents submission and explains that no selectable package is currently available.

---

### User Story 2 - Review booking requirements in the booking modal (Priority: P2)

An admin opens a booking from the dashboard and sees the same selected service requirements in the booking modal, using the same derived booking data rather than a separately maintained summary.

**Why this priority**: Operations staff need a reliable booking view to confirm what was requested before contacting the customer, preparing the studio, or generating the invoice.

**Independent Test**: Can be fully tested by opening a booking created from the form and verifying that the booking modal shows the exact selected service, package, setup, codes, quantities, durations, and additional requirements from the saved booking.

**Acceptance Scenarios**:

1. **Given** a booking was created from the form with package and requirement selections, **When** an admin opens the booking modal, **Then** the modal displays the same selected items in a clear booking summary.
2. **Given** a selected setup or requirement has a booking-facing code, **When** the booking modal is opened, **Then** the modal shows that code with the related item.
3. **Given** a legacy booking is missing some newer requirement metadata, **When** the booking modal is opened, **Then** the modal still shows the available requirement details without breaking the rest of the booking view.
4. **Given** a saved requirement is visible for studio fulfillment but not billable, **When** an admin reviews the booking modal, **Then** that requirement remains visible in the booking summary regardless of whether it later appears on the invoice.

---

### User Story 3 - Generate an invoice from booking requirements (Priority: P3)

An admin generates or opens an invoice for a booking and receives invoice line items that reflect the service requirements selected in the booking form, with no need to manually reconstruct the commercial breakdown.

**Why this priority**: Billing must match the confirmed booking request to avoid pricing disputes, rework, and incorrect invoices.

**Independent Test**: Can be fully tested by creating a booking from the form, opening or generating its invoice, and confirming that invoice line items match the stored booking service requirements and commercial selections.

**Acceptance Scenarios**:

1. **Given** a booking contains a selected package and priced requirements, **When** an invoice is generated, **Then** the invoice includes line items derived from those booking requirements.
2. **Given** a booking contains free or descriptive requirements that are part of fulfillment but not billable, **When** an invoice is generated, **Then** only billable requirements appear as invoice line items while non-billable details remain visible in the booking context.
3. **Given** an invoice already exists for a booking, **When** the booking-backed invoice is refreshed, **Then** the invoice line items remain aligned with the booking’s current saved requirements instead of diverging into a separate manual state.
4. **Given** a booking package was selected before a later package price change, **When** the invoice is generated or refreshed, **Then** the package line keeps the original saved booking price while add-on lines use the current active add-on prices.
5. **Given** an admin updates the saved booking requirements after submission, **When** the invoice is refreshed, **Then** the invoice updates from the latest saved booking version rather than staying on an older requirement snapshot.
6. **Given** an admin has unsaved booking requirement edits in the booking modal, **When** the admin attempts to open or refresh the invoice, **Then** the system requires the booking to be saved first before continuing.
7. **Given** a saved requirement is necessary for fulfillment visibility but not eligible for billing, **When** an invoice is generated or refreshed, **Then** that requirement stays visible in booking and invoice context notes while remaining excluded from billable invoice line items.

---

### Edge Cases

- When a service is selected but no valid package is available, the booking flow must stop submission and explain that no package can be booked yet.
- Legacy bookings missing newer requirement codes, package metadata, or setup pricing must still remain readable in booking review and invoice access.
- When a previously valid priced requirement becomes inactive after booking submission, invoice refresh must show that add-on as a zero-priced line for visibility and mark the booking or invoice for operational review.
- If admins have unsaved booking requirement edits in the booking modal, invoice opening or refresh must be blocked until the booking changes are saved.
- Descriptive custom notes must remain visible in booking context even when they do not become billable invoice lines.
- When the same requirement affects both fulfillment visibility and invoice eligibility, one explicit rule must govern it: the requirement stays visible in booking and invoice context summaries, but only becomes an invoice line item when marked billable.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST treat the booking form submission as the source of truth for the customer’s selected service requirements.
- **FR-002**: The system MUST save the selected service, package, setup, and additional requirement selections as structured booking data when a booking is submitted.
- **FR-003**: The system MUST preserve enough information for each selected requirement to identify its display name, commercial role, and any related code used in booking operations.
- **FR-004**: The system MUST preserve the booking duration, timing, and quantity information needed to interpret pricing and invoice generation for the selected requirements.
- **FR-005**: The system MUST use the saved booking requirement data to build the booking summary shown to the customer after submission, including the selected requirement details and the estimated booked prices captured at submission time.
- **FR-006**: The system MUST use the same saved booking requirement data to build the requirement summary shown in the booking detail modal for admins.
- **FR-007**: The booking detail modal MUST display setup codes and other requirement codes when those codes exist for the selected items.
- **FR-008**: The system MUST derive invoice line items from the same saved booking requirement data used by the booking form and booking modal.
- **FR-009**: The system MUST prevent duplicate commercial logic where the booking form, booking modal, and invoice each rely on separate manually maintained requirement definitions for the same booking.
- **FR-010**: The system MUST distinguish between billable booking requirements and non-billable descriptive requirements when constructing invoice line items.
- **FR-011**: The system MUST keep service package details visible in the booking summary, booking modal, and invoice context when a package was part of the customer’s selection.
- **FR-012**: The system MUST handle legacy or partially populated bookings gracefully by showing the best available requirement data without blocking booking review or invoice access.
- **FR-013**: The system MUST ensure that requirement selections displayed in downstream surfaces remain tied to the exact saved booking rather than recomputed from unrelated current defaults.
- **FR-014**: The system MUST support bookings that include setup-specific add-ons such as additional lighting, teleprompter, movement equipment, and free-text notes as part of the same requirement model.
- **FR-015**: The system MUST allow invoice generation to ignore non-priced notes while still keeping those notes available in the booking detail context.
- **FR-016**: The system MUST preserve the selected package price as booked at submission time for invoice use, even if the package price changes later.
- **FR-017**: The system MUST use the current active add-on prices when generating or refreshing invoice line items for add-ons.
- **FR-018**: The system MUST include any saved booking add-on that has no valid current active price as a zero-priced invoice line for visibility and MUST flag the booking or invoice for operational review.
- **FR-019**: The system MUST allow authorized admins to update saved booking requirements after submission.
- **FR-020**: The system MUST treat the latest saved booking requirement version as the source for invoice refresh, while preserving an auditable link between the invoice and the booking it was derived from.
- **FR-021**: The system MUST prevent a booking from being submitted when the selected service has no valid package available for booking and MUST provide a clear explanation to the customer.
- **FR-023**: The system MUST require admins to save any booking requirement edits before opening or refreshing an invoice from the booking modal.
- **FR-022**: The system MUST apply one explicit rule for requirements that affect both fulfillment visibility and invoice eligibility: they remain visible in booking and invoice context summaries, but appear as invoice line items only when marked billable.

### Key Entities *(include if feature involves data)*

- **Booking Service Selection**: The customer’s chosen service category and the package or session option selected for that booking.
- **Booking Requirement Item**: A structured selected item attached to a booking, such as a setup, coded setup image, add-on, equipment option, requirement note, or other commercial selection.
- **Booking Summary View**: The normalized customer-facing and admin-facing presentation of the saved booking requirements.
- **Invoice Billing Item**: A billable line item derived from saved booking requirement data for invoice presentation and payment tracking.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of newly submitted bookings that include structured requirements show matching service requirement details and estimated booked prices in the post-submission summary, booking modal, and invoice source data.
- **SC-002**: At least 95% of booking invoices generated from form-created bookings match the saved booking requirements without any manual item correction before sending the invoice to the customer.
- **SC-003**: Admin staff can confirm a booking’s selected service requirements from the booking modal in under 30 seconds for standard bookings with one service and up to five additional requirements during acceptance validation.
- **SC-004**: Support or operations corrections caused by missing or inconsistent booking requirement details between the form, booking modal, and invoice are reduced by at least 80% compared with the current baseline.

## Assumptions

- Existing service, package, setup, and add-on definitions remain the business source for what customers can select.
- Existing booking and invoice workflows remain in place; this feature aligns the requirement data that flows through them.
- Existing price tables continue to determine commercial amounts for billable items, while the booking record preserves the selected requirement context.
- Legacy bookings may not contain the full requirement structure used by newer bookings and therefore need compatibility handling rather than forced backfill.
- Free-text notes remain part of booking context even when they should not appear as billable invoice items.
