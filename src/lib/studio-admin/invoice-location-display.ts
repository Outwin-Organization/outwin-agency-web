import type { InvoiceDetail } from "@/features/studio-admin/hooks/useInvoice";
import { formatInvoiceSetupDisplay, formatSpaceDisplay } from "@/lib/studio-admin/invoice-item-display";
import { formatOutdoorLocation } from "@/lib/studio-admin/outdoor-location";

type InvoiceLocationBooking = Pick<
  NonNullable<InvoiceDetail["booking"]>,
  | "space_name"
  | "space_type"
  | "setup_name"
  | "setup_type"
  | "location_address"
  | "distance_category"
  | "is_indoor_location"
  | "has_power_supply"
  | "location_description"
>;

export function getInvoiceLocationDetails(
  booking?: InvoiceLocationBooking | null,
  setupLabel?: string | null,
) {
  if (!booking) return { name: "-", type: null };

  const outdoorLocation = formatOutdoorLocation(booking);
  if (outdoorLocation) return { name: outdoorLocation, type: null };

  const name = booking.space_name || formatSpaceDisplay(booking.space_type);
  const type = formatInvoiceSetupDisplay(
    setupLabel || booking.setup_name || booking.setup_type,
  );

  return { name, type: type || null };
}
