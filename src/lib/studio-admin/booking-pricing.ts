export interface BookingPricingInput {
  basePrice: number;
  discountAmount?: number | null;
  depositRequired?: number | null;
  amountPaid?: number | null;
}

export interface BookingPricingTotals {
  basePrice: number;
  discountAmount: number;
  totalAmount: number;
  depositRequired: number;
  amountPaid: number;
  balanceDue: number;
}

function normalizeMoney(value: number | null | undefined): number {
  if (value == null) return 0;
  if (!Number.isFinite(value)) throw new Error("يجب أن تكون قيم التسعير أرقاماً صالحة.");
  if (value < 0) throw new Error("يجب ألا تكون قيم التسعير سالبة.");
  return Math.round(value);
}

export function calculateBookingPricing(input: BookingPricingInput): BookingPricingTotals {
  const basePrice = normalizeMoney(input.basePrice);
  const discountAmount = normalizeMoney(input.discountAmount);
  const totalAmount = normalizeMoney(Math.max(basePrice - discountAmount, 0));
  const depositRequired =
    input.depositRequired == null ? normalizeMoney(totalAmount * 0.5) : normalizeMoney(input.depositRequired);
  const amountPaid = normalizeMoney(input.amountPaid);
  const balanceDue = normalizeMoney(Math.max(totalAmount - amountPaid, 0));

  return {
    basePrice,
    discountAmount,
    totalAmount,
    depositRequired,
    amountPaid,
    balanceDue,
  };
}