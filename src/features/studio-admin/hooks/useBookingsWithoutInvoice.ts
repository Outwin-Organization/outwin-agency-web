"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { hydrateBookingCatalogRows } from "@/lib/supabase/services/booking/booking-catalog.service";

export interface InvoiceableBooking {
  id: string;
  label: string;
  customerName: string;
}

export function useBookingsWithoutInvoice(search: string) {
  const supabase = createClient();

  const query = useQuery({
    queryKey: ["studio-admin", "invoiceable-bookings", search],
    queryFn: async (): Promise<InvoiceableBooking[]> => {
      const { data: bookings, error } = await supabase
        .from("bookings")
        .select("id, customer_name, service_type, service_id, booking_date, customers(full_name)")
        .order("booking_date", { ascending: false })
        .limit(20);

      if (error) throw error;

      type BookingRow = {
        id: string;
        customer_name: string | null;
        service_type: string | null;
        service_id: string | null;
        booking_date: string | null;
        customers: { full_name: string } | null;
      };

      const resolvedBookings = await hydrateBookingCatalogRows(
        supabase,
        (bookings ?? []) as unknown as BookingRow[]
      );
      return resolvedBookings
        .map((booking) => ({
          id: booking.id,
          label: `${booking.service_name || "خدمة الاستوديو"} - ${booking.booking_date ?? "-"}`,
          customerName: booking.customers?.full_name ?? booking.customer_name ?? "-",
        }))
        .filter(
          (booking) =>
            !search ||
            booking.customerName.toLowerCase().includes(search.toLowerCase()) ||
            booking.label.toLowerCase().includes(search.toLowerCase())
        );
    },
    enabled: search.length > 0,
  });

  return { results: query.data ?? [], isLoading: query.isLoading };
}
