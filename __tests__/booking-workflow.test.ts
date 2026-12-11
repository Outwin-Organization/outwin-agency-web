import {
  assertBookingWorkflowTransition,
  assertCancellationReason,
  canTransitionBookingWorkflow,
  getPaymentStatusForBookingTransition,
  getPaymentStatusForBookingWorkflow,
  isTerminalBookingWorkflowStatus,
} from "@/lib/studio-admin/booking-workflow";

describe("booking workflow mapping", () => {
  it.each([
    ["pending", "unpaid"],
    ["under_review", "unpaid"],
    ["confirmed", "partial"],
    ["completed", "paid"],
    ["cancelled", "unpaid"],
    ["expired", "standalone"],
  ] as const)("maps %s to %s", (workflowStatus, paymentStatus) => {
    expect(getPaymentStatusForBookingWorkflow(workflowStatus)).toBe(paymentStatus);
  });

  it("maps cancelled bookings from paid states to refund", () => {
    expect(getPaymentStatusForBookingTransition("cancelled", "partial")).toBe("refunded");
    expect(getPaymentStatusForBookingTransition("cancelled", "paid")).toBe("refunded");
    expect(getPaymentStatusForBookingTransition("cancelled", "unpaid")).toBe("unpaid");
  });

  it.each(["completed", "cancelled", "expired"] as const)("treats %s as terminal", (status) => {
    expect(isTerminalBookingWorkflowStatus(status)).toBe(true);
  });

  it.each(["pending", "under_review", "confirmed"] as const)("treats %s as non-terminal", (status) => {
    expect(isTerminalBookingWorkflowStatus(status)).toBe(false);
  });

  it("requires a cancellation reason only when cancelling", () => {
    expect(() => assertCancellationReason("cancelled", "")).toThrow();
    expect(() => assertCancellationReason("cancelled", "Customer requested cancellation")).not.toThrow();
    expect(() => assertCancellationReason("expired", null)).not.toThrow();
  });

  it("allows direct completion from active workflow states", () => {
    expect(canTransitionBookingWorkflow("pending", "completed")).toBe(true);
    expect(canTransitionBookingWorkflow("under_review", "completed")).toBe(true);
    expect(canTransitionBookingWorkflow("confirmed", "completed")).toBe(true);
  });

  it("prevents transitions away from terminal workflow states", () => {
    expect(() => assertBookingWorkflowTransition("completed", "confirmed")).toThrow();
    expect(() => assertBookingWorkflowTransition("cancelled", "under_review")).toThrow();
    expect(() => assertBookingWorkflowTransition("expired", "pending")).toThrow();
  });
});
