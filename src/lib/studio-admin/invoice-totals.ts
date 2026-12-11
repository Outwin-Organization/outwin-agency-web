export interface InvoiceTotalsInput {
  items: ReadonlyArray<{ quantity: number; unit_price: number }>;
  discountPercentage: number;
  amountPaid: number;
}

export function calculateInvoiceTotals({ items, discountPercentage, amountPaid }: InvoiceTotalsInput) {
  const subtotal = Math.round(items.reduce(
    (sum, item) => sum + Math.max(0, Number(item.quantity) || 0) * Math.max(0, Number(item.unit_price) || 0),
    0
  ));
  const safeDiscountPercentage = Math.min(100, Math.max(0, Math.round(Number(discountPercentage) || 0)));
  const discountAmount = Math.round(subtotal * safeDiscountPercentage / 100);
  const totalDue = Math.max(0, subtotal - discountAmount);

  return {
    subtotal,
    discountPercentage: safeDiscountPercentage,
    discountAmount,
    totalDue,
    amountRemaining: Math.round(Math.max(0, totalDue - Math.max(0, Number(amountPaid) || 0))),
  };
}
