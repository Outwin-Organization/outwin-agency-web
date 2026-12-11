"use client";

import { useInvoice } from "@/features/studio-admin/hooks/useInvoice";
import { useCurrentProfile } from "@/features/auth/hooks/useCurrentProfile";
import { InvoiceFormFields } from "@/features/studio-admin/components/InvoiceFormFields";
import { UpdateInvoiceInputsSchema } from "@/lib/schemas/inputs/open-booking-invoice-inputs.schema";

interface EditInvoiceModalProps {
  invoiceId: string;
  onClose: () => void;
}

export function EditInvoiceModal({ invoiceId, onClose }: EditInvoiceModalProps) {
  const { canManageStudio } = useCurrentProfile();
  const { invoice, updateInvoice, isUpdating } = useInvoice(invoiceId);

  if (!invoice || !canManageStudio) return null;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    const parsed = UpdateInvoiceInputsSchema.safeParse({
      invoice_id: invoiceId,
      booking_id: invoice.booking?.id,
      base_price: form.get("base_price"),
      discount_amount: form.get("discount_amount"),
      total_amount: form.get("total_amount"),
      deposit_required: form.get("deposit_required"),
      amount_paid: form.get("amount_paid"),
      balance_due: form.get("balance_due"),
      due_date: form.get("due_date"),
      notes: form.get("notes") ?? undefined,
      reason: form.get("reason"),
    });

    if (!parsed.success) return;

    updateInvoice(parsed.data, { onSuccess: onClose });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-studio-surface-dim/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg bg-studio-surface-container/90 backdrop-blur-md border border-studio-outline-variant rounded-xl shadow-2xl overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-4 left-4 text-studio-on-surface-variant hover:text-studio-on-surface transition-colors"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
        <div className="p-6 border-b border-studio-outline-variant">
          <h2 className="font-studio-headline-md text-studio-headline-md text-studio-on-surface">
            تعديل الفاتورة {invoice.invoice_number}
          </h2>
          <p className="text-studio-on-surface-variant font-studio-body-md text-studio-body-md mt-1">
            سيتم تسجيل هذا التعديل في سجل الفاتورة
          </p>
        </div>
        <form className="p-6 space-y-6" onSubmit={handleSubmit}>
          <InvoiceFormFields amountDefault={invoice.subtotal} notesDefault={invoice.items[0]?.item_description ?? ""} />

          <div className="space-y-2">
            <label className="block text-studio-label-md font-bold text-studio-primary uppercase tracking-wider" htmlFor="due_date">
              تاريخ الاستحقاق
            </label>
            <input
              id="due_date"
              name="due_date"
              type="date"
              defaultValue={invoice.due_date}
              required
              style={{ colorScheme: "dark" }}
              className="w-full px-4 py-3 bg-studio-surface-container-highest border border-studio-outline-variant rounded-lg focus:ring-2 focus:ring-studio-primary focus:border-transparent outline-none transition-all text-studio-on-surface"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-studio-label-md font-bold text-studio-primary uppercase tracking-wider" htmlFor="reason">
              سبب التعديل <span className="text-studio-error">*</span>
            </label>
            <textarea
              id="reason"
              name="reason"
              rows={2}
              required
              placeholder="مثال: تصحيح السعر بناءً على طلب العميل"
              className="w-full px-4 py-3 bg-studio-surface-container-highest border border-studio-outline-variant rounded-lg focus:ring-2 focus:ring-studio-primary focus:border-transparent outline-none transition-all text-studio-on-surface resize-none"
            />
          </div>

          <div className="flex flex-row-reverse gap-4 pt-2 -mx-6 -mb-6 px-6 py-6 bg-studio-surface-container-low border-t border-studio-outline-variant">
            <button
              type="submit"
              disabled={isUpdating}
              className="flex-1 py-3.5 bg-studio-primary text-studio-on-primary font-studio-headline-md rounded-lg shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{isUpdating ? "جاري الحفظ..." : "حفظ التعديلات"}</span>
              {!isUpdating && <span className="material-symbols-outlined">check</span>}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-8 py-3.5 border border-studio-outline-variant text-studio-on-surface-variant font-studio-headline-md rounded-lg hover:bg-studio-surface-container-highest transition-all"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
