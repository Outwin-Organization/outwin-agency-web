import type { InvoiceDetail } from "@/features/studio-admin/hooks/useInvoice";
import { calculateInvoiceTotals } from "@/lib/studio-admin/invoice-totals";

export type InvoiceDraftItem = Pick<
  InvoiceDetail["items"][number],
  "item_key" | "item_name" | "item_description" | "unit"
> & {
  quantity: number | "";
  unit_price: number | "";
};

export type InvoiceDraftPreview = Pick<
  InvoiceDetail,
  "items" | "subtotal" | "discount_amount" | "discount_percentage" | "total_amount" | "balance_due" | "notes"
>;

export function sanitizeInvoiceDraftItems(items: InvoiceDraftItem[]) {
  return items.map((item) => ({
    item_key: item.item_key,
    item_name: item.item_name.trim(),
    item_description: item.item_description?.trim() || null,
    unit: item.unit?.trim() || null,
    quantity: Math.max(0, Math.round(Number(item.quantity) || 0)),
    unit_price: Math.max(0, Math.round(Number(item.unit_price) || 0)),
  }));
}

export function buildInvoiceDraftPreview(
  invoice: Pick<InvoiceDetail, "id" | "items" | "amount_paid">,
  items: InvoiceDraftItem[],
  discountPercentage: number,
  notes: string,
): InvoiceDraftPreview {
  const previewItems = sanitizeInvoiceDraftItems(items)
    .map((item, index) => ({
      id: invoice.items[index]?.id ?? `draft-${index}`,
      invoice_id: invoice.id,
      ...item,
      description: item.item_description ?? undefined,
      total_price: item.quantity * item.unit_price,
      sort_order: index,
    }));
  const totals = calculateInvoiceTotals({
    items: previewItems,
    discountPercentage,
    amountPaid: invoice.amount_paid,
  });

  return {
    items: previewItems,
    subtotal: totals.subtotal,
    discount_amount: totals.discountAmount,
    discount_percentage: totals.discountPercentage,
    total_amount: totals.totalDue,
    balance_due: totals.amountRemaining,
    notes: notes || null,
  };
}
