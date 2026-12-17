import type { InvoiceDetail } from "@/features/studio-admin/hooks/useInvoice";
import { formatSpaceDisplay } from "@/lib/studio-admin/invoice-item-display";

type InvoiceLocationBooking = Pick<
  NonNullable<InvoiceDetail["booking"]>,
  "space_name" | "space_type" | "service_name" | "service_type"
>;

export function getInvoiceLocationDetails(
  booking?: InvoiceLocationBooking | null,
  serviceLabel?: string | null,
) {
  if (!booking) return { space: "-", service: "-" };

  const space = booking.space_name || formatSpaceDisplay(booking.space_type);
  const service = booking.service_name || serviceLabel || booking.service_type || "-";

  return { space, service };
}
