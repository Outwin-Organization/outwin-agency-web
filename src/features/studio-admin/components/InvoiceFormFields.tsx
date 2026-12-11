"use client";

import { useEffect, useState } from "react";
import { calculateBookingPricing } from "@/lib/studio-admin/booking-pricing";

interface InvoiceFormFieldsProps {
  amountDefault?: number;
  notesDefault?: string;
}

export function InvoiceFormFields({ amountDefault = 0, notesDefault = "" }: InvoiceFormFieldsProps) {
  const [basePrice, setBasePrice] = useState(amountDefault);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [amountPaid, setAmountPaid] = useState(0);
  const [totals, setTotals] = useState(() =>
    calculateBookingPricing({ basePrice: amountDefault, discountAmount: 0, amountPaid: 0 })
  );

  useEffect(() => {
    const discountAmount = basePrice * (discountPercent / 100);
    setTotals(calculateBookingPricing({ basePrice, discountAmount, amountPaid }));
  }, [basePrice, discountPercent, amountPaid]);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-studio-label-md font-bold text-studio-primary uppercase tracking-wider" htmlFor="base_price">
            المجموع الفرعي
          </label>
          <input
            id="base_price"
            name="base_price"
            type="number"
            step="1"
            min="0"
            value={basePrice || ""}
            onChange={(event) => setBasePrice(parseFloat(event.target.value) || 0)}
            placeholder="0.00"
            required
            className="w-full px-4 py-3 bg-studio-surface-container-highest border border-studio-outline-variant rounded-lg focus:ring-2 focus:ring-studio-primary focus:border-transparent outline-none transition-all text-studio-on-surface font-mono text-lg"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-studio-label-md font-bold text-studio-primary uppercase tracking-wider" htmlFor="discount_percent">
            نسبة الخصم %
          </label>
          <input
            id="discount_percent"
            name="discount_percent"
            type="number"
            step="1"
            min="0"
            max="100"
            value={discountPercent || ""}
            onChange={(event) => setDiscountPercent(parseFloat(event.target.value) || 0)}
            placeholder="0"
            className="w-full px-4 py-3 bg-studio-surface-container-highest border border-studio-outline-variant rounded-lg focus:ring-2 focus:ring-studio-primary focus:border-transparent outline-none transition-all text-studio-on-surface font-mono text-lg"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-studio-label-md font-bold text-studio-primary uppercase tracking-wider" htmlFor="amount_paid">
            المدفوع
          </label>
          <input
            id="amount_paid"
            name="amount_paid"
            type="number"
            step="1"
            min="0"
            value={amountPaid || ""}
            onChange={(event) => setAmountPaid(parseFloat(event.target.value) || 0)}
            placeholder="0.00"
            className="w-full px-4 py-3 bg-studio-surface-container-highest border border-studio-outline-variant rounded-lg focus:ring-2 focus:ring-studio-primary focus:border-transparent outline-none transition-all text-studio-on-surface font-mono text-lg"
          />
        </div>
      </div>

      <div className="bg-studio-surface-container-high rounded-xl p-4 border border-studio-outline-variant/50 space-y-2">
        <div className="flex justify-between items-center text-studio-on-surface-variant">
          <span className="font-studio-label-md">قيمة الخصم</span>
          <span className="font-mono font-bold text-studio-on-surface">{totals.discountAmount.toFixed(0)} جنيه</span>
        </div>
        <div className="flex justify-between items-center text-studio-on-surface-variant">
          <span className="font-studio-label-md">الإجمالي بعد الخصم</span>
          <span className="font-mono font-bold text-studio-on-surface">{totals.totalAmount.toFixed(0)} جنيه</span>
        </div>
        <div className="flex justify-between items-center text-studio-on-surface-variant">
          <span className="font-studio-label-md">المتبقي</span>
          <span className="font-mono font-bold text-studio-on-surface">{totals.balanceDue.toFixed(0)} جنيه</span>
        </div>
      </div>

      <input type="hidden" name="discount_amount" value={totals.discountAmount} />
      <input type="hidden" name="total_amount" value={totals.totalAmount} />
      <input type="hidden" name="deposit_required" value={totals.depositRequired} />
      <input type="hidden" name="balance_due" value={totals.balanceDue} />

      <div className="space-y-2">
        <label className="block text-studio-label-md font-bold text-studio-primary uppercase tracking-wider" htmlFor="notes">
          ملاحظات الفاتورة
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={notesDefault}
          placeholder="ملاحظات خاصة بالفاتورة"
          className="w-full px-4 py-3 bg-studio-surface-container-highest border border-studio-outline-variant rounded-lg focus:ring-2 focus:ring-studio-primary focus:border-transparent outline-none transition-all text-studio-on-surface resize-none"
        />
      </div>
    </>
  );
}
