"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "@/i18n/routing";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { useCurrentProfile } from "@/features/auth/hooks/useCurrentProfile";
import { useInvoice, type InvoiceDetail } from "@/features/studio-admin/hooks/useInvoice";
import { calculateInvoiceTotals } from "@/lib/studio-admin/invoice-totals";
import {
  buildInvoiceDraftPreview,
  sanitizeInvoiceDraftItems,
  type InvoiceDraftItem,
  type InvoiceDraftPreview,
} from "@/lib/studio-admin/invoice-draft-preview";
import type { InvoiceStatus } from "@/lib/studio-admin/invoice-status";
import { BookingStatusModal } from "@/components/studio/bookings/BookingStatusModal";

type EditableItem = InvoiceDraftItem;

type InvoiceDraftFormValues = {
  items: EditableItem[];
  discountPercentage: number;
  notes: string;
};

const INVOICE_ITEM_LABELS: Record<string, string> = { gimbal_slider: "جيمبال / سلايدر", custom_decoration: "ديكور مخصص", rgb_lighting: "إضاءة RGB إضافية", podcast_mic: "ميكروفون إضافي", prime_lens: "كاميرا إضافية + Prime Lens", teleprompter: "ملقن النص" };

function invoiceItemName(item: InvoiceDetail["items"][number]): string {
  const key = item.item_key?.split(":").pop() ?? "";
  const rawName = item.item_name.replace(/^معدات إضافية:\s*/, "").trim();
  const label = INVOICE_ITEM_LABELS[key] ?? INVOICE_ITEM_LABELS[rawName];
  if (label) return "معدات إضافية: " + label;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(item.item_name)) {
    return "بند خدمة";
  }
  return item.item_name;
}

function blankItem(): EditableItem {
  return {
    item_key: null,
    item_name: "",
    item_description: "",
    unit: "",
    quantity: 1,
    unit_price: "",
  };
}

const EMPTY_ITEMS: EditableItem[] = [];

function editableItems(items: InvoiceDetail["items"]): EditableItem[] {
  const existingItems = items.map((item) => ({
    item_key: item.item_key,
    item_name: invoiceItemName(item),
    item_description: item.item_description ?? "",
    unit: item.unit ?? "",
    quantity: Math.round(Number(item.quantity) || 0),
    unit_price: Number(item.unit_price) > 0 ? Math.round(Number(item.unit_price)) : ("" as const),
  }));

  return existingItems.length > 0 ? existingItems : [blankItem()];
}

function invoiceFormDefaults(invoice: InvoiceDetail): InvoiceDraftFormValues {
  return {
    items: editableItems(invoice.items),
    discountPercentage: Math.round(Number(invoice.discount_percentage) || 0),
    notes: invoice.notes ?? "",
  };
}

const NEXT_STATUS: Partial<Record<InvoiceStatus, { status: InvoiceStatus; label: string }>> = {
  sent: { status: "awaiting_approval", label: "تحويل إلى انتظار الموافقة" },
  awaiting_approval: { status: "awaiting_payment", label: "اعتماد وانتظار الدفع" },
};

export function InvoiceDraftEditor({
  invoice,
  onPreviewChange,
}: {
  invoice: InvoiceDetail;
  onPreviewChange?: (preview: InvoiceDraftPreview | null) => void;
}) {
  const router = useRouter();
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const { canManageStudio, isLoading: isRoleLoading } = useCurrentProfile();
  const isDraft = invoice.status === "draft";
  const canMutate = canManageStudio;
  const canEdit = canMutate && isDraft;
  const canEditItems = canEdit;
  const { saveDraft, isSavingDraft, issueInvoice, isIssuing, updateStatus, isUpdatingStatus, voidAndReissue, isReissuing } = useInvoice(invoice.id);
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<InvoiceDraftFormValues>({
    defaultValues: invoiceFormDefaults(invoice),
    mode: "onChange",
  });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  useEffect(() => {
    reset(invoiceFormDefaults(invoice));
  }, [invoice, reset]);

  const watchedItems = useWatch({ control, name: "items" });
  const watchedDiscountPercentage = useWatch({ control, name: "discountPercentage" });
  const watchedNotes = useWatch({ control, name: "notes" });
  const formItems = useMemo(() => watchedItems ?? EMPTY_ITEMS, [watchedItems]);
  const nextTransition = NEXT_STATUS[invoice.status];

  const totals = useMemo(() => {
    const calculated = calculateInvoiceTotals({
      items: formItems.map((item) => ({ ...item, quantity: Math.round(Number(item.quantity) || 0), unit_price: Math.round(Number(item.unit_price) || 0) })),
      discountPercentage: watchedDiscountPercentage,
      amountPaid: invoice.amount_paid,
    });
    return { ...calculated, remaining: calculated.amountRemaining };
  }, [formItems, invoice.amount_paid, watchedDiscountPercentage]);

  useEffect(() => {
    if (!onPreviewChange) return;
    if (!canEdit) {
      onPreviewChange(null);
      return;
    }

    onPreviewChange(
      buildInvoiceDraftPreview(invoice, formItems, watchedDiscountPercentage, watchedNotes)
    );
  }, [canEdit, formItems, invoice, onPreviewChange, watchedDiscountPercentage, watchedNotes]);

  const isSaving = isSubmitting || isSavingDraft;
  const hasItems = formItems.length > 0;
  const bookingId = invoice.booking?.id;
  const money = (value: number) => Math.round(value).toLocaleString("ar-EG");

  const persistDraft = async (values: InvoiceDraftFormValues) => {
    const items = sanitizeInvoiceDraftItems(values.items);
    if (!canEdit || items.length === 0 || items.some((item) => !item.item_name)) return false;

    await saveDraft({
      items,
      discountPercentage: Math.min(100, Math.max(0, Math.round(Number(values.discountPercentage) || 0))),
      notes: values.notes,
    });
    reset({ ...values, items, notes: values.notes ?? "" });
    return true;
  };

  const saveDraftSubmit = handleSubmit(async (values) => {
    await persistDraft(values);
  });

  const issueDraftSubmit = handleSubmit(async (values) => {
    const saved = isDirty ? await persistDraft(values) : true;
    if (!saved) return;
    await issueInvoice();
  });

  const handleReissue = async () => {
    const reason = window.prompt("سبب إلغاء الفاتورة وإعادة إصدارها:");
    if (reason === null) return;
    const newInvoiceId = await voidAndReissue(reason);
    router.push(`/invoices/${newInvoiceId}/preview`);
  };

  const cancelInvoice = async () => {
    const reason = window.prompt("سبب إلغاء الفاتورة:");
    if (!reason?.trim()) return;
    await updateStatus({ status: "cancelled", reason });
  };

  if (statusModalOpen && bookingId) {
    return (
      <BookingStatusModal
        open
        onClose={() => setStatusModalOpen(false)}
        bookingId={bookingId}
      />
    );
  }

  return (
    <section dir="rtl" className="no-print w-full rounded-2xl border border-slate-700 bg-[#051824] p-5 text-white">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">تحرير الفاتورة</h2>
          <p className="text-xs text-slate-400">
            {isDraft
              ? "يمكنك تعديل بنود الفاتورة والأسعار والخصم والملاحظات بحرية قبل الإصدار."
              : "الفاتورة تم إصدارها. يمكنك استخدام 'إلغاء وإعادة إصدار' لإنشاء مسودة وتعديلها."}
          </p>
        </div>
        {!canMutate && !isRoleLoading && <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">عرض فقط</span>}
      </div>

      {isDraft ? (
        <form onSubmit={saveDraftSubmit} className="space-y-5">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-sm">
              <thead className="bg-[#0B1E28] text-white">
                <tr>
                  <th className="p-3 text-right">البند</th>
                  <th className="p-3 text-right">الوصف</th>
                  <th className="p-3">الوحدة</th>
                  <th className="p-3">الكمية</th>
                  <th className="p-3">سعر الوحدة</th>
                  <th className="p-3">الإجمالي</th>
                  <th className="p-3">حذف</th>
                </tr>
              </thead>
              <tbody>
                {fields.map((field, index) => {
                  const row = formItems[index] ?? blankItem();
                  const lineTotal = Math.max(0, Math.round(Number(row.quantity) || 0)) * Math.max(0, Math.round(Number(row.unit_price) || 0));

                  return (
                    <tr key={field.id} className="border-b border-slate-700 even:bg-slate-800/40">
                      <td className="p-2 align-top">
                        <input
                          aria-label="اسم البند"
                          disabled={!canEditItems}
                          {...register(`items.${index}.item_name`, { required: true })}
                          className="w-full rounded border border-slate-600 bg-slate-950 p-2 disabled:opacity-70"
                        />
                        {errors.items?.[index]?.item_name ? <p className="mt-1 text-xs text-red-300">اسم البند مطلوب</p> : null}
                      </td>
                      <td className="p-2 align-top">
                        <textarea
                          aria-label="وصف البند"
                          disabled={!canEditItems}
                          rows={2}
                          {...register(`items.${index}.item_description`)}
                          className="w-full min-w-[220px] rounded border border-slate-600 bg-slate-950 p-2 disabled:opacity-70"
                        />
                      </td>
                      <td className="p-2 align-top">
                        <input
                          aria-label="الوحدة"
                          disabled={!canEditItems}
                          {...register(`items.${index}.unit`)}
                          className="w-28 rounded border border-slate-600 bg-slate-950 p-2 text-center disabled:opacity-70"
                        />
                      </td>
                      <td className="p-2 align-top">
                        <input
                          aria-label="الكمية"
                          disabled={!canEditItems}
                          type="number" inputMode="numeric"
                          min="0"
                          step="1"
                          {...register(`items.${index}.quantity`)}
                          className="w-24 rounded border border-slate-600 bg-slate-950 p-2 text-center disabled:opacity-70"
                        />
                      </td>
                      <td className="p-2 align-top">
                        <input
                          aria-label="سعر الوحدة"
                          disabled={!canEditItems}
                          type="number" inputMode="numeric"
                          min="0"
                          step="1"
                          {...register(`items.${index}.unit_price`)}
                          placeholder="أدخل السعر"
                          className="w-32 rounded border border-slate-600 bg-slate-950 p-2 text-center disabled:opacity-70"
                        />
                      </td>
                      <td className="p-2 text-center align-top font-bold">{money(lineTotal)}</td>
                      <td className="p-2 text-center align-top">
                        <button
                          type="button"
                          aria-label="حذف البند"
                          disabled={!canEditItems || fields.length === 1}
                          onClick={() => remove(index)}
                          className="rounded p-2 text-red-300 hover:bg-red-500/10 disabled:opacity-30"
                        >
                          <span className="material-symbols-outlined">delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <button
                type="button"
                disabled={!canEditItems}
                onClick={() => append(blankItem())}
                className="rounded-lg border border-cyan-300 px-4 py-2 text-sm font-bold text-cyan-200 disabled:opacity-40"
              >
                + إضافة بند
              </button>
              <label htmlFor="invoice-notes" className="mt-4 block text-sm text-slate-300">ملاحظات خاصة</label>
              <textarea
                id="invoice-notes"
                disabled={!canEdit}
                rows={4}
                {...register("notes")}
                className="mt-1 w-full rounded-lg border border-slate-600 bg-[#0b2230] p-3 disabled:opacity-70"
              />
            </div>
            <div className="rounded-xl bg-[#0b2230] p-4">
              <label className="flex items-center justify-between gap-3">
                الخصم (%)
                <input
                  disabled={!canEdit}
                  type="number" inputMode="numeric"
                  min="0"
                  max="100"
                  step="1"
                  {...register("discountPercentage", { setValueAs: (value) => Math.min(100, Math.max(0, Number(value) || 0)) })}
                  className="w-28 rounded border border-slate-600 bg-slate-900 p-2 text-center disabled:opacity-70"
                />
              </label>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><dt>الإجمالي الفرعي</dt><dd>{money(totals.subtotal)} جنيه</dd></div>
                <div className="flex justify-between"><dt>قيمة الخصم</dt><dd>{money(totals.discountAmount)} جنيه</dd></div>
                <div className="flex justify-between font-bold text-cyan-200"><dt>الإجمالي النهائي</dt><dd>{money(totals.totalDue)} جنيه</dd></div>
                <div className="flex justify-between"><dt>المدفوع</dt><dd>{money(invoice.amount_paid)} جنيه</dd></div>
                <div className="flex justify-between font-bold"><dt>المتبقي</dt><dd>{money(totals.remaining)} جنيه</dd></div>
              </dl>
            </div>
          </div>

          {canMutate ? (
            <div className="flex flex-wrap justify-end gap-3">
              {bookingId ? (
                <button
                  type="button"
                  onClick={() => setStatusModalOpen(true)}
                  className="rounded-lg border border-cyan-300 px-5 py-2.5 font-bold text-cyan-200"
                >
                  تغيير حالة الطلب
                </button>
              ) : null}
              <button
                type="submit"
                disabled={!canEdit || !isDirty || isSaving || !hasItems}
                className="rounded-lg bg-slate-700 px-5 py-2.5 font-bold disabled:opacity-50"
              >
                {isSaving ? "جارٍ الحفظ..." : "حفظ المسودة"}
              </button>
              <button
                type="button"
                disabled={!canEdit || isSaving || isIssuing || !hasItems}
                onClick={issueDraftSubmit}
                className="rounded-lg bg-cyan-300 px-5 py-2.5 font-bold text-slate-950 disabled:opacity-50"
              >
                {isIssuing ? "جارٍ الإرسال..." : "إرسال وقفل"}
              </button>
            </div>
          ) : null}
        </form>
      ) : null}

      {!isDraft ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="invoice-notes-readonly" className="block text-sm text-slate-300">ملاحظات خاصة</label>
            <textarea
              id="invoice-notes-readonly"
              disabled
              value={watchedNotes}
              rows={4}
              className="mt-1 w-full rounded-lg border border-slate-600 bg-[#0b2230] p-3 opacity-70"
            />
          </div>
          <div className="rounded-xl bg-[#0b2230] p-4">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt>الإجمالي الفرعي</dt><dd>{money(totals.subtotal)} جنيه</dd></div>
              <div className="flex justify-between"><dt>قيمة الخصم</dt><dd>{money(totals.discountAmount)} جنيه</dd></div>
              <div className="flex justify-between font-bold text-cyan-200"><dt>الإجمالي النهائي</dt><dd>{money(totals.totalDue)} جنيه</dd></div>
              <div className="flex justify-between"><dt>المدفوع</dt><dd>{money(invoice.amount_paid)} جنيه</dd></div>
              <div className="flex justify-between font-bold"><dt>المتبقي</dt><dd>{money(totals.remaining)} جنيه</dd></div>
            </dl>
          </div>
        </div>
      ) : null}

      {canMutate && !isDraft && !["voided", "cancelled"].includes(invoice.status) ? (
        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <button type="button" disabled={isUpdatingStatus} onClick={cancelInvoice} className="rounded-lg border border-red-300 px-5 py-2.5 font-bold text-red-200 disabled:opacity-50">إلغاء الفاتورة</button>
          {nextTransition && (
            <button type="button" disabled={isUpdatingStatus} onClick={() => updateStatus({ status: nextTransition.status })} className="rounded-lg bg-cyan-300 px-5 py-2.5 font-bold text-slate-950 disabled:opacity-50">{nextTransition.label}</button>
          )}
          <button type="button" disabled={isReissuing} onClick={handleReissue} className="rounded-lg bg-amber-300 px-5 py-2.5 font-bold text-slate-950 disabled:opacity-50">
            {isReissuing ? "جارٍ الإنشاء..." : "إلغاء وإعادة إصدار"}
          </button>
        </div>
      ) : null}
    </section>
  );
}
