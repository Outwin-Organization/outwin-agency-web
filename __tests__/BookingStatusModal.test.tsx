import { readFileSync } from "fs";
import path from "path";

describe("BookingStatusModal workflow selector", () => {
  it("does not expose independent payment status controls", () => {
    const source = readFileSync(path.join(process.cwd(), "src/components/studio/bookings/BookingStatusModal.tsx"), "utf8");

    expect(source).toContain("حالة الدفع المشتقة");
    expect(source).toContain("getPaymentStatusForBookingWorkflow(status)");
    expect(source).not.toContain("PAYMENT_STATUS_ORDER");
    expect(source).not.toContain("setPaymentStatus");
    expect(source).not.toContain("paymentStatus:");
  });
});