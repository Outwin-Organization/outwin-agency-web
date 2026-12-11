Feature: Booking-Centric Order & Invoice Workflow
Objective

Redesign the Studio Booking management workflow so that the Booking becomes the single source of truth for the entire customer lifecycle. Every action (review, editing, status updates, payment progress, cancellation, and invoice generation) must originate from and remain synchronized with the Booking.

Invoices must become a representation of the booking, not an independent entity with duplicated business data.

Business Goals
Make the Booking the central entity of the workflow.
Eliminate duplicated information between Booking and Invoice.
Simplify the order management process for Studio Admin.
Allow administrators to manage the complete booking lifecycle from a single modal.
Keep invoices synchronized with booking status and payment status.
Maintain one invoice preview/template regardless of where it is opened.
Functional Requirements
1. Booking Details Modal

Redesign the existing Booking Detail Modal to become the primary management interface.

The modal should display the complete booking submitted from the customer form, including:

Customer information
Contact information
Space
Service
Setup
Booking date
Time slot
Hours
Number of attendees
Script information
Equipment selection
Photographer requirement
Editing requirement
Editing type
Custom equipment
Notes
Any future booking fields

Display human-readable names instead of database IDs.

The modal becomes the single place where booking information is viewed and edited.

2. Booking Status & Payment Status

Replace the separate Booking Status and Payment Status controls with a single unified workflow selector.

The allowed mappings are:

Booking Status	Payment Status
Pending	Unpaid
Under Review	Unpaid
Confirmed	Partially Paid
Completed	Paid
Cancelled	Refunded
Expired	Standalone

Administrators should never select payment status independently.

Payment status should automatically follow the selected booking status.

3. Cancellation

The modal should include:

Cancel Booking action
Cancellation Reason input

The cancellation reason field must only appear when the booking status becomes Cancelled.

Cancellation must always be performed manually by an administrator.

4. Expiration

Remove automatic booking expiration.

Bookings should never expire automatically.

Expired status can only be applied manually by administrators.

Remove all timeout-based booking expiration logic.

5. Booking Editing

The Booking Modal should include an Edit mode.

When Edit mode is enabled, administrators may modify every editable booking field.

Examples:

Customer information
Space
Service
Setup
Booking date
Time
Hours
Script
Equipment
Photographer
Editing
Custom equipment
Notes

Save Changes should only appear while editing.

6. Quick Actions

The Booking Modal should provide quick actions:

Contact Customer

Open WhatsApp using the customer's phone number.

Edit Booking

Enable editing mode.

Save Changes

Visible only during editing.

Generate Invoice

Generate the booking invoice.

After generation:

Open invoice preview.
Allow downloading PDF.
Allow sending invoice to customer through WhatsApp.
7. Invoice Architecture

Invoices must no longer duplicate booking information.

Booking remains the source of truth.

Invoice should reference the booking and render its current information.

Any booking updates should be reflected in the invoice whenever appropriate.

8. Invoice Preview

There must be only one invoice preview page.

Whether opened from:

Booking Modal
Invoice List

Both must use exactly the same preview route and template.

No duplicated preview implementations.

9. Invoice Design

Redesign the invoice professionally.

Include:

Company Information
Outwin Studio
Logo
Tax Number
Commercial Registration
Address
Contact information
Website
Email
WhatsApp
Customer Information
Customer Name
Phone
Email
Organization (if applicable)
Booking Details

Display names instead of IDs.

Include:

Space
Service
Setup
Date
Time
Hours
Attendees
Script
Equipment
Photographer
Editing
Custom equipment
Notes
Pricing

Include:

Base Price
Discount
Total
Deposit Required
Remaining Balance

The administrator enters the service price before issuing the invoice.

10. Invoice Workflow

First invoice generation:

Booking Status:

Under Review

Payment Status:

Unpaid

The customer reviews:

Requested services
Final price

If approved:

Customer pays 50% deposit.

Administrator updates booking to:

Booking Status:

Confirmed

Payment Status:

Partially Paid

After the studio session is completed:

Administrator updates booking to:

Booking Status:

Completed

Payment Status:

Paid
11. Synchronization Rules

Booking is the source of truth.

Changing booking status updates payment status according to the defined workflow.

Changing booking details should be reflected in the invoice.

Invoice should never own duplicated business information already stored in Booking.

Non-Functional Requirements
Reuse existing hooks, services, repositories, server actions, and Supabase logic whenever possible.
Do not duplicate business logic.
Keep the current architecture consistent.
Search the codebase before creating any new service or component.
Prefer extending existing components over replacing them.
Use the existing invoice generation flow where possible.
Use a single invoice preview implementation.
Preserve backward compatibility where feasible.
Constraints

Before implementation:

Audit the current booking and invoice architecture.
Search for reusable hooks, services, repositories, and server actions.
Identify architectural gaps.
Produce an implementation plan.
Wait for approval before modifying any code.

Do not implement anything until the specification, architecture review, and implementation plan have been approved.