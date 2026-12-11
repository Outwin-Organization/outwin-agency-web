"use client";

import { useEffect, useState } from "react";

export interface ExpiryCountdown {
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

/**
 * Single source of truth for the E-25 24h countdown — ticks down to
 * `expiresAt` (bookings.expires_at) directly, rather than each caller
 * recomputing a +24h deadline from a submission timestamp. Previously
 * duplicated independently in BookingCard.tsx and BookingDetailModal.tsx.
 */
export function useExpiryCountdown(expiresAt: string): ExpiryCountdown {
  const deadline = new Date(expiresAt).getTime();

  const calc = (): ExpiryCountdown => {
    const diff = deadline - Date.now();
    if (diff <= 0) return { hours: 0, minutes: 0, seconds: 0, expired: true };
    const hours = Math.floor(diff / 3_600_000);
    const minutes = Math.floor((diff % 3_600_000) / 60_000);
    const seconds = Math.floor((diff % 60_000) / 1_000);
    return { hours, minutes, seconds, expired: false };
  };

  const [countdown, setCountdown] = useState<ExpiryCountdown>({
    hours: 0,
    minutes: 0,
    seconds: 0,
    expired: false,
  });

  useEffect(() => {
    setCountdown(calc());
    const id = setInterval(() => setCountdown(calc()), 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt]);

  return countdown;
}
