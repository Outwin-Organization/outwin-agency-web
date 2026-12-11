import { calculateBookingPricing } from "@/lib/studio-admin/booking-pricing";

describe("calculateBookingPricing", () => {
  it("calculates total, default deposit, and balance from booking-owned values", () => {
    expect(
      calculateBookingPricing({
        basePrice: 1000,
        discountAmount: 150,
        amountPaid: 300,
      })
    ).toEqual({
      basePrice: 1000,
      discountAmount: 150,
      totalAmount: 850,
      depositRequired: 425,
      amountPaid: 300,
      balanceDue: 550,
    });
  });

  it("uses an explicit deposit when provided", () => {
    expect(calculateBookingPricing({ basePrice: 1000, depositRequired: 200 }).depositRequired).toBe(200);
  });

  it("does not allow discounts or payments to make totals negative", () => {
    expect(calculateBookingPricing({ basePrice: 100, discountAmount: 150, amountPaid: 50 })).toMatchObject({
      totalAmount: 0,
      balanceDue: 0,
    });
  });

  it("rejects negative values", () => {
    expect(() => calculateBookingPricing({ basePrice: -1 })).toThrow("\u0633\u0627\u0644\u0628\u0629");
  });
});
