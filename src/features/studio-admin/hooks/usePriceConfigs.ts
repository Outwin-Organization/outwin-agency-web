"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { PriceConfig } from "@/lib/schemas/price-config.schema";

export default function usePriceConfigs() {
  const supabase = createClient();

  const { data, isLoading, isError, error, refetch } = useQuery<PriceConfig[]>({
    queryKey: ["price-configs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("price_config")
        .select("*")
        .eq("is_active", true)
        .order("key", { ascending: true });

      if (error) {
        console.error("Error fetching price configs:", error);
        throw error;
      }

      return (data || []) as PriceConfig[];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  return {
    priceConfigs: data || [],
    isLoading,
    isError,
    error,
    refetch,
  };
}
