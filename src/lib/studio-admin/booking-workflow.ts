import type { BookingStatusKey } from "@/lib/studio-admin/booking-status";
import type { InvoicePaymentStatusKey } from "@/lib/studio-admin/payment-status";

export type BookingWorkflowStatusKey = Exclude<BookingStatusKey, "blocked">;
export type BookingWorkflowPaymentStatusKey = Exclude<InvoicePaymentStatusKey, "draft">;

export const BOOKING_WORKFLOW_TO_PAYMENT_STATUS: Record<
  BookingWorkflowStatusKey,
  BookingWorkflowPaymentStatusKey
> = {
  pending: "unpaid",
  under_review: "unpaid",
  confirmed: "partial",
  completed: "paid",
  cancelled: "unpaid",
  expired: "standalone",
};

export const TERMINAL_BOOKING_WORKFLOW_STATUSES = ["completed", "cancelled", "expired"] as const;

const ALLOWED_BOOKING_WORKFLOW_TRANSITIONS: Record<
  BookingWorkflowStatusKey,
  BookingWorkflowStatusKey[]
> = {
  pending: ["pending", "under_review", "confirmed", "completed", "cancelled", "expired"],
  under_review: ["under_review", "confirmed", "completed", "cancelled", "expired"],
  confirmed: ["confirmed", "completed", "cancelled", "expired"],
  completed: ["completed"],
  cancelled: ["cancelled"],
  expired: ["expired"],
};

export function getPaymentStatusForBookingWorkflow(
  status: BookingWorkflowStatusKey
): BookingWorkflowPaymentStatusKey {
  return BOOKING_WORKFLOW_TO_PAYMENT_STATUS[status];
}

export function isTerminalBookingWorkflowStatus(status: BookingWorkflowStatusKey): boolean {
  return TERMINAL_BOOKING_WORKFLOW_STATUSES.includes(
    status as (typeof TERMINAL_BOOKING_WORKFLOW_STATUSES)[number]
  );
}

export function assertCancellationReason(
  status: BookingWorkflowStatusKey,
  cancellationReason?: string | null
): void {
  if (status === "cancelled" && !cancellationReason?.trim()) {
    throw new Error("سبب الإلغاء مطلوب عند إلغاء الحجز.");
  }
}

export function canTransitionBookingWorkflow(
  currentStatus: BookingWorkflowStatusKey,
  nextStatus: BookingWorkflowStatusKey
): boolean {
  return ALLOWED_BOOKING_WORKFLOW_TRANSITIONS[currentStatus]?.includes(nextStatus) ?? false;
}

export function assertBookingWorkflowTransition(
  currentStatus: BookingWorkflowStatusKey,
  nextStatus: BookingWorkflowStatusKey
): void {
  if (!canTransitionBookingWorkflow(currentStatus, nextStatus)) {
    throw new Error("لا يمكن تنفيذ هذا الانتقال في سير عمل الحجز.");
  }
}

export function getPaymentStatusForBookingTransition(
  status: BookingWorkflowStatusKey,
  currentPaymentStatus: BookingWorkflowPaymentStatusKey = "unpaid"
): BookingWorkflowPaymentStatusKey {
  if (status !== "cancelled") return getPaymentStatusForBookingWorkflow(status);
  return currentPaymentStatus === "partial" || currentPaymentStatus === "paid" || currentPaymentStatus === "refunded"
    ? "refunded"
    : "unpaid";
}
