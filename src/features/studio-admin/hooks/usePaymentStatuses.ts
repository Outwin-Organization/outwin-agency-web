"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";

export function usePaymentStatuses() {
  const supabase = createClient();
  return useQuery({
    queryKey: ["studio-admin", "payment-statuses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payment_statuses")
        .select("id, status_key, status_name_ar, status_name_en, color_code")
        .order("created_at");
      if (error) throw error;
      return data ?? [];
    },
    staleTime: 5 * 60 * 1000,
  });
}
