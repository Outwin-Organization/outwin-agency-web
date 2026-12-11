export function invoiceCustomerName(
  bookingName: string | null | undefined,
  customerName: string | null | undefined,
  fallback = "عميل غير محدد"
): string {
  return bookingName?.trim() || customerName?.trim() || fallback;
}
