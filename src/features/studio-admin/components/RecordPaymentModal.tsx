"use client";

import { useRecordPayment, usePaymentMethods } from "@/features/studio-admin/hooks/useRecordPayment";
import { useCurrentProfile } from "@/features/auth/hooks/useCurrentProfile";
import { RecordPaymentInputsSchema } from "@/lib/schemas/inputs/record-payment-inputs.schema";

interface RecordPaymentModalProps {
  invoiceId: string;
  bookingId: string;
  balanceDue: number;
  onClose: () => void;
}

export function RecordPaymentModal({ invoiceId, bookingId, balanceDue, onClose }: RecordPaymentModalProps) {
  const { canManageStudio } = useCurrentProfile();
  const { paymentMethods } = usePaymentMethods();
  const { recordPayment, isRecording } = useRecordPayment(invoiceId);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    const parsed = RecordPaymentInputsSchema.safeParse({
      invoice_id: invoiceId,
      booking_id: bookingId,
      amount: form.get("amount"),
      payment_method_id: form.get("payment_method_id"),
      reference_number: form.get("reference_number") ?? undefined,
      payment_date: form.get("payment_date"),
    });

    if (!parsed.success) return;

    recordPayment(parsed.data, { onSuccess: onClose });
  };

  const today = new Date().toISOString().split("T")[0];

  if (!canManageStudio) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-studio-surface-dim/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md bg-studio-surface-container border border-studio-outline-variant rounded-xl shadow-2xl overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-4 left-4 text-studio-on-surface-variant hover:text-studio-on-surface transition-colors"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
        <div className="p-6 border-b border-studio-outline-variant">
          <h2 className="font-studio-headline-md text-studio-headline-md text-studio-on-surface">تسجيل دفعة</h2>
          <p className="text-studio-on-surface-variant font-studio-body-md text-studio-body-md mt-1">
            المبلغ المتبقي: {balanceDue.toFixed(0)} جنيه
          </p>
        </div>
        <form className="p-6 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="block text-studio-label-md font-bold text-studio-primary uppercase tracking-wider" htmlFor="payment-amount">
              مبلغ الدفعة
            </label>
            <input
              id="payment-amount"
              name="amount"
              type="number"
              step="1"
              defaultValue={balanceDue}
              required
              className="w-full px-4 py-3 bg-studio-surface-container-highest border border-studio-outline-variant rounded-lg focus:ring-2 focus:ring-studio-primary focus:border-transparent outline-none transition-all text-studio-on-surface font-mono"
            />
            <p className="text-studio-label-md text-studio-on-surface-variant">
              يمكنك تسجيل دفعة جزئية مخصصة. إذا تجاوزت الدفعة المبلغ المتبقي سيتم تسجيلها واعتبارها بحاجة إلى مراجعة مالية.
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-studio-label-md font-bold text-studio-primary uppercase tracking-wider" htmlFor="payment-method">
              طريقة الدفع
            </label>
            <select
              id="payment-method"
              name="payment_method_id"
              required
              defaultValue=""
              className="w-full appearance-none px-4 py-3 bg-studio-surface-container-highest border border-studio-outline-variant rounded-lg focus:ring-2 focus:ring-studio-primary focus:border-transparent outline-none transition-all text-studio-on-surface"
            >
              <option disabled value="">
                اختر طريقة الدفع...
              </option>
              {paymentMethods.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-studio-label-md font-bold text-studio-primary uppercase tracking-wider" htmlFor="reference-number">
              رقم المرجع (اختياري)
            </label>
            <input
              id="reference-number"
              name="reference_number"
              type="text"
              placeholder="رقم التحويل أو الإيصال"
              className="w-full px-4 py-3 bg-studio-surface-container-highest border border-studio-outline-variant rounded-lg focus:ring-2 focus:ring-studio-primary focus:border-transparent outline-none transition-all text-studio-on-surface"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-studio-label-md font-bold text-studio-primary uppercase tracking-wider" htmlFor="payment-date">
              تاريخ الدفعة
            </label>
            <input
              id="payment-date"
              name="payment_date"
              type="date"
              defaultValue={today}
              required
              style={{ colorScheme: "dark" }}
              className="w-full px-4 py-3 bg-studio-surface-container-highest border border-studio-outline-variant rounded-lg focus:ring-2 focus:ring-studio-primary focus:border-transparent outline-none transition-all text-studio-on-surface"
            />
          </div>

          <div className="flex flex-row-reverse gap-4 pt-2">
            <button
              type="submit"
              disabled={isRecording}
              className="flex-1 py-3 bg-studio-primary text-studio-on-primary font-studio-title-lg rounded-lg shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{isRecording ? "جاري التسجيل..." : "تسجيل الدفعة"}</span>
              {!isRecording && <span className="material-symbols-outlined">check</span>}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border border-studio-outline-variant text-studio-on-surface-variant rounded-lg hover:bg-studio-surface-container-highest transition-all"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
