import { calculateInvoiceTotals } from "@/lib/studio-admin/invoice-totals";

describe("calculateInvoiceTotals", () => {
  it("recalculates subtotal, discount, total due, and remaining amount", () => {
    expect(calculateInvoiceTotals({
      items: [{ quantity: 2, unit_price: 750 }, { quantity: 1, unit_price: 200 }],
      discountPercentage: 10,
      amountPaid: 500,
    })).toEqual({
      subtotal: 1700,
      discountPercentage: 10,
      discountAmount: 170,
      totalDue: 1530,
      amountRemaining: 1030,
    });
  });

  it("clamps invalid negative values and discounts above 100 percent", () => {
    expect(calculateInvoiceTotals({
      items: [{ quantity: -2, unit_price: 750 }, { quantity: 1, unit_price: 200 }],
      discountPercentage: 120,
      amountPaid: -1,
    })).toEqual({
      subtotal: 200,
      discountPercentage: 100,
      discountAmount: 200,
      totalDue: 0,
      amountRemaining: 0,
    });
  });
});
