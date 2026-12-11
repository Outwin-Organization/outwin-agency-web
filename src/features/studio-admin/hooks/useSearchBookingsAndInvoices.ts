"use client";

import { useRef, useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import {
  searchBookingsAndInvoices,
  type SearchResults,
} from "@/lib/supabase/services/search/search-bookings-and-invoices.service";

const DEBOUNCE_MS = 300;
const CACHE_STALE_MS = 60_000;

export function useSearchBookingsAndInvoices(query: string, enabled = true) {
  // Stable client reference — avoids creating a new instance on every render
  const supabaseRef = useRef(createClient());
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const trimmed = debouncedQuery.trim();

  const { data, isLoading, isFetching, error } = useQuery<SearchResults>({
    queryKey: ["studio-admin", "search", trimmed],
    queryFn: () => searchBookingsAndInvoices(supabaseRef.current, trimmed),
    enabled,
    staleTime: CACHE_STALE_MS,
  });

  return {
    bookings: data?.bookings ?? [],
    invoices: data?.invoices ?? [],
    isLoading,
    isFetching,
    error,
  };
}
