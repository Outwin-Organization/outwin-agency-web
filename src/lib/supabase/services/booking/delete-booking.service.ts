"use client";

import { createClient } from "@/lib/supabase/client";

/** studio_manager only — enforced by `bookings_delete_studio_manager` RLS policy. */
export default async function deleteBookingService(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("bookings").delete().eq("id", id);
  if (error) throw error;
}
