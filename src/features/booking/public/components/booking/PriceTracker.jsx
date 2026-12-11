"use client";

import { useMemo } from "react";
import usePriceConfigs from "@/features/studio-admin/hooks/usePriceConfigs";
import { calculateBookingPrice } from "@/lib/utils/functions/booking-price-calculator";

export function PriceTracker({ form }) {
  const { priceConfigs = [], isLoading } = usePriceConfigs();

  const totalPrice = useMemo(() => {
    if (isLoading || !priceConfigs.length) return 0;

    try {
      return calculateBookingPrice(form, priceConfigs);
    } catch (error) {
      console.error("Error calculating price:", error);
      return 0;
    }
  }, [form, priceConfigs, isLoading]);

  // Don't show if no price yet
  if (!totalPrice || totalPrice === 0) return null;

  return (
    <div className="fixed top-4 left-4 z-50 animate-in fade-in slide-in-from-left-5 duration-300">
      <div className="bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent)]/10 backdrop-blur-xl border border-[var(--color-accent)]/30 rounded-2xl px-6 py-4 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-[var(--color-accent)] text-2xl">
            payments
          </span>
          <div>
            <p className="text-white/60 text-xs font-medium mb-0.5">الإجمالي التقريبي</p>
            <p className="text-white text-2xl font-bold tracking-tight">
              {totalPrice.toLocaleString("ar-EG")}
              <span className="text-[var(--color-accent)] text-lg mr-1">ج.م</span>
            </p>
          </div>
        </div>

        {/* Hint */}
        <p className="text-white/40 text-[10px] mt-2 text-center">
          السعر النهائي قد يختلف حسب التفاصيل
        </p>
      </div>
    </div>
  );
}
