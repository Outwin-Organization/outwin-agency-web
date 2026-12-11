"use client";

import { createClient } from "@/lib/supabase/client";

export interface UpdateBookingInput {
  id: string;
  space_type?: string;
  service_type?: string;
  setup_type?: string;
  booking_date?: string;
  time_slot_start?: string;
  time_slot_end?: string;
  hours_count?: number;
  manual_price?: number | null;
  is_manual?: boolean;
}

export default async function updateBookingService({ id, ...fields }: UpdateBookingInput): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("bookings").update(fields).eq("id", id);
  if (error) throw error;
}
