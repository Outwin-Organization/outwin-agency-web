"use client";

import { useMemo } from "react";
import usePriceConfigs from "@/features/studio-admin/hooks/usePriceConfigs";
import { calculateBookingPrice, type BookingPriceFormInput } from "@/lib/utils/functions/booking-price-calculator";

interface PriceTrackerProps {
  form: BookingPriceFormInput;
  currentStep: number;
}

export function PriceTracker({ form, currentStep }: PriceTrackerProps) {
  const { priceConfigs } = usePriceConfigs();

  const totalPrice = useMemo(() => {
    return calculateBookingPrice(form, priceConfigs);
  }, [form, priceConfigs]);

  // Don't show on Step 10 (confirmation page)
  if (currentStep === 10) return null;

  // Don't show if no selections made yet
  if (totalPrice === 0) return null;

  return (
    <div className="fixed top-6 left-6 z-50 bg-[#0B1621] backdrop-blur-xl border border-[var(--color-accent)]/30 rounded-2xl px-6 py-4 shadow-2xl shadow-[var(--color-accent)]/10 min-w-[200px] animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="flex flex-col gap-1">
        <span className="text-white/40 text-xs font-medium uppercase tracking-wider">
          الإجمالي
        </span>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-[var(--color-accent)] tabular-nums">
            {totalPrice.toLocaleString()}
          </span>
          <span className="text-white/50 text-sm font-medium">جنيه</span>
        </div>
      </div>
    </div>
  );
}
