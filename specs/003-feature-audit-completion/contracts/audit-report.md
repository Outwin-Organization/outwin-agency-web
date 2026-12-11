# Contract: Audit Report

## Purpose

The implementation must produce an audit report before architectural changes and update it after completion. The report is the evidence that changes were justified by current implementation gaps rather than assumptions.

## Required Current-State Audit

Before code changes, document:
- Current booking lifecycle.
- Current invoice lifecycle.
- Current workflow states, including Expired support.
- Current validation behavior.
- Existing UI components.
- Existing server actions.
- Existing hooks.
- Existing services.
- Customer booking form path from open to submit.
- Booking creation result and customer success/WhatsApp behavior.
- Admin dashboard visibility and booking review path.
- Customer contact path.
- Invoice open/create-or-reuse/view/download/WhatsApp path.
- Deposit, direct full-payment completion, cancellation, refund tracking, expired, and history behavior.
- Existing tests that cover the workflow.
- Existing database support for one invoice per booking under repeated and simultaneous admin actions.

## Requirement Classification

Each functional requirement must be classified as one of:
- Already implemented
- Partially implemented
- Missing
- Incorrect implementation
- UI improvement only

Each classification must include concise evidence from the current implementation or validation run.

## Final Report Sections

The final report must contain:
1. Existing workflow discovered
2. Audit findings
3. Missing scenarios
4. Validation issues
5. UI improvements
6. Workflow improvements
7. Components reused
8. Components modified
9. Components intentionally left unchanged
10. Database changes if any
11. Tests added
12. Manual validation performed
13. Remaining recommendations

## Migration Documentation

If a database migration is introduced, the report must document:
- Why it is required
- Existing data impact
- Rollback strategy

A migration is allowed only when the audit proves the current schema cannot support a mandatory requirement, including the exact-one-invoice concurrency guarantee.

## Pass Criteria

- No implementation change is listed without an audit finding.
- No existing component, hook, service, action, query, or UI is replaced unless the report explains why it was incorrect.
- Database migrations, if any, include explicit audit evidence, data impact, and rollback strategy.
- Visible admin invoice UX exposes View Invoice, Download PDF, and WhatsApp actions without a separate Generate Invoice workflow.