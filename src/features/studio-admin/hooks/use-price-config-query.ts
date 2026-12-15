"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import fetchAllPriceConfigs from "@/lib/supabase/services/prices/fetch-all-price-configs.service";

export const PRICE_CONFIGS_QUERY_KEY = ["price-configs"] as const;

export function usePriceConfigQuery() {
  const supabase = useMemo(() => createClient(), []);

  return useQuery({
    queryKey: PRICE_CONFIGS_QUERY_KEY,
    queryFn: () => fetchAllPriceConfigs(supabase),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  });
}
