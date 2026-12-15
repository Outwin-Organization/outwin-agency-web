"use client";

import { usePriceConfigQuery } from "./use-price-config-query";

export default function usePriceConfigs() {
  const { data, isLoading, isError, error, refetch } = usePriceConfigQuery();

  return {
    priceConfigs: data ?? [],
    isLoading,
    isError,
    error,
    refetch,
  };
}
