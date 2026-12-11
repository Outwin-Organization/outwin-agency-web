import { readFileSync } from "fs";
import path from "path";
import { getPaymentStatusForBookingWorkflow } from "@/lib/studio-admin/booking-workflow";

describe("booking workflow mutation integration contract", () => {
  it("derives payment status from workflow status", () => {
    expect(getPaymentStatusForBookingWorkflow("pending")).toBe("unpaid");
    expect(getPaymentStatusForBookingWorkflow("under_review")).toBe("unpaid");
    expect(getPaymentStatusForBookingWorkflow("confirmed")).toBe("partial");
    expect(getPaymentStatusForBookingWorkflow("completed")).toBe("paid");
    expect(getPaymentStatusForBookingWorkflow("cancelled")).toBe("refunded");
    expect(getPaymentStatusForBookingWorkflow("expired")).toBe("standalone");
  });

  it("does not expose paymentStatus as mutation input", () => {
    const source = readFileSync(path.join(process.cwd(), "src/features/studio-admin/hooks/useBookingStatus.ts"), "utf8");
    expect(source).toContain("getPaymentStatusForBookingWorkflow(input.status)");
    expect(source).not.toContain("input.paymentStatus");
  });
});
