import type { InvoiceDetail } from "@/features/studio-admin/hooks/useInvoice";
import {
  buildBookingRequirementsSummary,
  readBookingRequirementsSnapshot,
} from "@/lib/booking/requirements-snapshot";
import { invoiceCompanyConfig } from "@/lib/studio-admin/invoice-company-config";
import { getInvoiceLocationDetails } from "@/lib/studio-admin/invoice-location-display";
import {
  invoiceSetupDisplay,
  invoiceItemTitle,
  invoiceItemUnit,
  invoiceItemUnitPrice,
} from "@/lib/studio-admin/invoice-item-display";
import { INVOICE_TERMS } from "@/lib/studio-admin/invoice-terms";
import {
  INVOICE_PAYMENT_CLOSING,
  INVOICE_PAYMENT_INSTRUCTIONS,
  INVOICE_PAYMENT_METHODS,
  INVOICE_PAYMENT_POWERED_BY,
} from "@/lib/studio-admin/invoice-payment-details";
import { getBookingStatusConfig } from "@/lib/studio-admin/booking-status";

const statusLabelsAr: Record<string, string> = {
  unpaid: "بانتظار الدفع",
  processing: "قيد المعالجة",
  partial: "دفع جزئي",
  paid: "مدفوع بالكامل",
  pending_approval: "بانتظار الموافقة",
  cancelled: "ملغاة",
  draft: "بانتظار الدفع",
  sent: "تم الإرسال",
  awaiting_approval: "بانتظار الموافقة",
  awaiting_payment: "بانتظار الدفع",
  voided: "مبطلة ومستبدلة",
};

function quantityText(quantity: unknown): string {
  const amount = Number(quantity || 0);
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(0);
}

function InvoiceTermsSection({
  title,
  terms,
}: {
  title: string;
  terms: typeof INVOICE_TERMS;
}) {
  return (
    <div
      dir="rtl"
      className="terms-and-conditions-container invoice-terms-section rounded border border-[#d1d5db] bg-[#f9fafb] p-4 text-right text-[11px] leading-[1.6] text-[#1f2937]"
    >
      <div className="mb-3 border-b border-[#e5e7eb] pb-2 text-center">
        <h3 className="m-0 text-[14px] font-bold">{title}</h3>
        <span className="text-[10px] text-[#6b7280]">Terms &amp; Conditions</span>
      </div>
      {terms.map((term, index) => (
        <div
          key={term.title}
          className={`invoice-term ${index === terms.length - 1 ? "mb-0" : "mb-[10px]"}`}
        >
          <strong>{term.title}</strong>
          <br />
          <span>{term.body}</span>
          {term.note ? (
            <>
              <br />
              <span className="text-[10px] text-[#4b5563]">{term.note}</span>
            </>
          ) : null}
        </div>
      ))}
    </div>
  );
}



interface InvoicePrintTemplateProps {
  invoice?: InvoiceDetail;
  containerId?: string;
}

export function InvoicePrintTemplate({
  invoice,
  containerId = "printable-invoice",
}: InvoicePrintTemplateProps) {
  const currency = invoiceCompanyConfig?.currency ?? "ج.م";
  const printedCustomerName =
    invoice?.customer?.full_name ||
    invoice?.customer?.registered_full_name?.trim() ||
    "عميل غير محدد";
  const subtotal = Number(invoice?.subtotal || 0);
  const discountAmount = Number(invoice?.discount_amount || 0);
  const totalAmount = Number(
    invoice?.total_amount || Math.max(subtotal - discountAmount, 0)
  );
  const discountPercent = subtotal > 0 ? (discountAmount / subtotal) * 100 : 0;
  const summary = invoice?.booking
    ? buildBookingRequirementsSummary(readBookingRequirementsSnapshot(invoice.booking))
    : null;
  const setupName = invoiceSetupDisplay(invoice?.booking, summary?.setupLabel);
  const serviceLabel = summary?.lines.find((line) => line.key === "service")?.value;
  const locationDetails = getInvoiceLocationDetails(invoice?.booking, serviceLabel);
  const bookingStatus = getBookingStatusConfig(invoice?.booking?.booking_statuses?.status_key ?? "pending");
  const bookingTime = invoice?.booking?.time_slot_start && invoice?.booking?.time_slot_end
    ? `${invoice.booking.time_slot_start} - ${invoice.booking.time_slot_end}`
    : "-";
  const printDateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const printDate = `${printDateParts.find((part) => part.type === "year")?.value}-${printDateParts.find((part) => part.type === "month")?.value}-${printDateParts.find((part) => part.type === "day")?.value}`;
  const confirmedAt = invoice?.booking?.booking_statuses?.status_key === "confirmed" && invoice?.booking?.updated_at
    ? new Date(invoice.booking.updated_at)
    : null;
  const confirmationDate = confirmedAt && !Number.isNaN(confirmedAt.getTime())
    ? new Intl.DateTimeFormat("ar-EG", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(confirmedAt)
    : null;
  const confirmationClock = confirmedAt && !Number.isNaN(confirmedAt.getTime())
    ? new Intl.DateTimeFormat("ar-EG", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(confirmedAt)
    : null;

  const items = Array.isArray(invoice?.items)
    ? [...invoice.items].sort(
      (firstItem, secondItem) => firstItem.sort_order - secondItem.sort_order
    )
    : [];
  const summaryNotes =
    summary?.lines
      ?.filter((line) => line.key !== "session_details")
      .map(
        (line) =>
          `${line.label}: ${line.value}${line.priceText ? ` - ${line.priceText}` : ""}`
      ) ?? [];
  const rawNotes = invoice?.notes
    ? [invoice.notes]
    : summaryNotes.length > 0
      ? summaryNotes
      : items.map((item) => item?.item_description).filter(Boolean);
  const notesList =
    rawNotes.length > 0
      ? rawNotes
        .join("\n")
        .split(/[،,\n]/)
        .map((note) => note.trim())
        .filter(Boolean)
      : [];

  return (
    <div
      id={containerId}
      className="space-y-0.5 bg-white"
      data-customer-name={printedCustomerName}
    >
      <div
        style={{
          pageBreakAfter: "always",
          breakAfter: "page",
        }}
        dir="rtl"
        className="invoice-page invoice-first-page w-[210mm] overflow-visible p-[34px] bg-[#f7fbff] text-[#102433] rounded-xl shadow-xl flex flex-col justify-between box-border font-arabic"
      >
        <div>
          <div className="mb-[18px] rounded-lg bg-[#001522] p-[18px] text-[#cbe6fc]">
            <div className="flex items-start justify-between">
              <div>
                <img
                  src="/assets/main-studio-logo.png?v=header"
                  alt={invoiceCompanyConfig?.englishName || "Outwin Studio"}
                  className="h-[42px] w-auto object-contain"
                />
                <p className="mt-1 text-right text-[10px] text-[#bcc9c9]">
                  {invoiceCompanyConfig?.website || ""}
                </p>
              </div>
              <div>
                <h2 className="dir-rtl text-right text-[23px] font-bold">
                  فاتورة خدمات
                </h2>
                <p className="dir-rtl mt-1 text-right text-[10px] text-[#bcc9c9]">
                  رقم الفاتورة: {invoice.invoice_number || "-"}
                </p>
              </div>
            </div>
          </div>

          <div className={`mb-3.5 grid gap-2.5 ${confirmationDate && confirmationClock ? "grid-cols-4" : "grid-cols-3"}`}>
            <div className="min-h-[50px] rounded-xl bg-[#112d3d] p-[10px] text-right">
              <span className="block text-[9px] font-bold text-[#cbe6fc]">
                وقت الفاتورة
              </span>
              <span className="mt-[4px] block text-[11px] font-bold text-white">
                {invoice?.created_at
                  ? new Intl.DateTimeFormat("ar-EG", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }).format(new Date(invoice.created_at))
                  : "-"}
              </span>
            </div>
            <div className="min-h-[50px] rounded-xl bg-[#112d3d] p-[10px] text-right">
              <span className="block text-[9px] font-bold text-[#cbe6fc]">
                تاريخ الطباعة
              </span>
              <span className="mt-[4px] block text-[11px] font-bold text-white">
                {printDate}
              </span>
            </div>
            <div className="min-h-[50px] rounded-xl bg-[#112d3d] p-[10px] text-right">
              <span className="block text-[9px] font-bold text-[#cbe6fc]">
                حالة الفاتورة
              </span>
              <span className="mt-[4px] block text-[11px] font-bold text-white">
                {bookingStatus.label || statusLabelsAr[invoice?.payment_status_key ?? "unpaid"] || "بانتظار الدفع"}
              </span>
            </div>
            {confirmationDate && confirmationClock ? (
              <div className="min-h-[50px] rounded-xl bg-[#112d3d] p-[10px] text-right">
                <span className="block text-[9px] font-bold text-[#cbe6fc]">
                  تأكيد الحجز
                </span>
                <div dir="rtl" className="mt-[4px] flex items-center justify-between text-[11px] font-bold text-white">
                  <span className="text-right">{confirmationDate}</span>
                  <span className="text-left">{confirmationClock}</span>
                </div>
              </div>
            ) : null}
          </div>

          <div className="dir-rtl mb-3.5 grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <div className="rounded-lg border border-[#d7e2ea] bg-white p-2.5 text-right">
                <span className="block text-[9px] text-[#5b6c78]">
                  اسم العميل
                </span>
                <span className="mt-0.5 block text-[11px] font-bold text-[#102433]">
                  {printedCustomerName}
                </span>
              </div>
              <div className="rounded-lg border border-[#d7e2ea] bg-white p-2.5 text-right">
                <span className="block text-[9px] text-[#5b6c78]">
                  رقم الواتساب
                </span>
                <span className="mt-0.5 block text-[11px] font-bold text-[#102433]">
                  {invoice?.customer?.whatsapp_number || "-"}
                </span>
              </div>
              <div className="rounded-lg border border-[#d7e2ea] bg-white p-2.5 text-right">
                <span className="block text-[9px] text-[#5b6c78]">
                  البريد الإلكتروني
                </span>
                <span className="mt-0.5 block text-[11px] font-bold text-[#102433]">
                  {invoice?.customer?.email || "-"}
                </span>
              </div>
              <div className="rounded-lg border border-[#d7e2ea] bg-white p-2.5 text-right">
                <span className="block text-[9px] text-[#5b6c78]">
                  تاريخ الجلسة
                </span>
                <span className="mt-0.5 block text-[11px] font-bold text-[#102433]">
                  {invoice?.booking?.booking_date || "-"}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="rounded-lg border border-[#d7e2ea] bg-white p-2.5 text-right">
                <span className="block text-[9px] text-[#5b6c78]">
                  المساحة
                </span>
                <span className="mt-0.5 block text-[11px] font-bold text-[#102433]">
                  {locationDetails.space}
                </span>
              </div>
              <div className="rounded-lg border border-[#d7e2ea] bg-white p-2.5 text-right">
                <span className="block text-[9px] text-[#5b6c78]">الخدمة</span>
                <span className="mt-0.5 block text-[11px] font-bold text-[#102433]">
                  {locationDetails.service}
                </span>
              </div>
              <div className="rounded-lg border border-[#d7e2ea] bg-white p-2.5 text-right">
                <span className="block text-[9px] text-[#5b6c78]">
                  السيت أب
                </span>
                <span className="mt-0.5 block text-[11px] font-bold text-[#102433]">
                  {setupName || "-"}
                </span>
              </div>
              <div className="rounded-lg border border-[#d7e2ea] bg-white p-2.5 text-right">
                <span className="block text-[9px] text-[#5b6c78]">
                  الموعد
                </span>
                <span className="mt-0.5 block text-[11px] font-bold text-[#102433]">
                  {bookingTime}
                </span>
              </div>
            </div>
          </div>
          <div className="invoice-items-table dir-rtl mt-2 overflow-hidden rounded-md border border-[#cbd5e1] break-inside-avoid">
            <table dir="rtl" className="w-full border-collapse text-right">
              <thead>
                <tr className="bg-[#0B1E28] text-[9.5px] font-bold text-white">
                  <th className="w-[6%] border-l border-[#1B2F3B] p-2 text-center">م</th>
                  <th className="w-[32%] border-l border-[#1B2F3B] p-2 text-right">
                    البند / الخدمة
                  </th>
                  <th className="w-[18%] border-l border-[#1B2F3B] p-2 text-center">
                    النوع / الوحدة
                  </th>
                  <th className="w-[8%] border-l border-[#1B2F3B] p-2 text-center">
                    الكمية
                  </th>
                  <th className="w-[14%] border-l border-[#1B2F3B] p-2 text-center">
                    سعر الوحدة
                  </th>
                  <th className="w-[14%] p-2 text-center">الإجمالي</th>
                </tr>
              </thead>
              <tbody className="text-[9.5px]">
                {items.length > 0 ? (
                  items.map((item, idx) => (
                    <tr
                      key={item?.id || idx}
                      className={idx % 2 === 1 ? "bg-[#f8fafc]" : "bg-white"}
                    >
                      <td className="border-l border-t border-[#d7e2ea] p-2 text-center">
                        {idx + 1}
                      </td>
                      <td className="border-l border-t border-[#d7e2ea] p-2">
                        <span className="block font-semibold">
                          {invoiceItemTitle(item)}
                        </span>
                      </td>
                      <td className="border-l border-t border-[#d7e2ea] p-2 text-center">
                        {invoiceItemUnit(item.unit)}
                      </td>
                      <td className="border-l border-t border-[#d7e2ea] p-2 text-center">
                        {quantityText(item?.quantity)}
                      </td>
                      <td className="border-l border-t border-[#d7e2ea] p-2 text-center">
                        {invoiceItemUnitPrice(item)}
                      </td>
                      <td className="border-t border-[#d7e2ea] p-2 text-center">
                        {Number(item?.total_price || 0).toFixed(0)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-3 text-center text-slate-400">
                      لا توجد بنود متاحة
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="dir-rtl mt-4 flex gap-4">
            <div
              dir="ltr"
              className="flex flex-1 flex-col gap-2 rounded-xl bg-[#112d3d] p-3 text-[11px]"
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-[9.5px] text-[#cbe6fc]">المجموع الفرعي</span>
                <span className="font-bold text-white">{`${subtotal.toFixed(0)} ${currency}`}</span>
              </div>
              <div className="flex w-full items-center justify-between">
                <span className="text-[9.5px] text-[#cbe6fc]">الخصم</span>
                <span className="font-bold text-white">
                  {`${discountPercent.toFixed(0)}% / ${discountAmount.toFixed(0)} ${currency}`}
                </span>
              </div>
              <div className="flex w-full items-center justify-between border-t border-slate-700 pt-1.5">
                <span className="text-[10px] font-bold text-[#69d7da]">
                  الإجمالي المستحق
                </span>
                <span className="text-[11px] font-bold text-[#69d7da]">
                  {`${totalAmount.toFixed(0)} ${currency}`}
                </span>
              </div>
              {invoice?.payment_status_key === "partial" ||
                invoice?.payment_status_key === "paid" ? (
                <>
                  <div className="flex w-full items-center justify-between">
                    <span className="text-[9.5px] text-[#cbe6fc]">المبلغ المدفوع</span>
                    <span className="font-bold text-white">
                      {`${Number(invoice?.amount_paid || 0).toFixed(0)} ${currency}`}
                    </span>
                  </div>
                  <div className="flex w-full items-center justify-between">
                    <span className="text-[9.5px] text-[#cbe6fc]">المبلغ المتبقي</span>
                    <span className="font-bold text-white">
                      {`${Number(invoice?.balance_due || 0).toFixed(0)} ${currency}`}
                    </span>
                  </div>
                </>
              ) : null}
            </div>

            <div
              dir="rtl"
              className="flex flex-1 flex-col justify-start rounded-xl border border-[#d7e2ea] bg-white p-3 text-right"
            >
              <span className="mb-2 block border-b border-slate-100 pb-1 text-[11px] font-bold text-[#102433]">
                الملاحظات وتفاصيل الحجز
              </span>
              {notesList.length > 0 ? (
                <div className="flex flex-col gap-1.5">
                  {notesList
                    .filter((note) => !note.includes("المساحة:"))
                    .map((note, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-2 text-[9.5px] leading-relaxed text-[#5b6c78]"
                      >
                        <span className="break-all">{note}</span>
                      </div>
                    ))}
                </div>
              ) : (
                <span className="mt-1.5 block text-[9.5px] text-[#5b6c78]">
                  لا توجد ملاحظات إضافية
                </span>
              )}
            </div>
          </div>

        </div>
      </div>

      <div
        dir="rtl"
        style={{
          pageBreakAfter: "auto",
        }}
        className="invoice-page invoice-terms-page box-border flex min-h-0 w-[210mm] flex-col justify-start overflow-visible rounded-xl bg-[#f7fbff] p-[32px] text-[#102433] shadow-xl"
      >
        <div>
          <InvoiceTermsSection title="الشروط والأحكام" terms={INVOICE_TERMS} />
          <section
            dir="rtl"
            className="invoice-payment-section mt-3 break-inside-avoid rounded-lg border border-[#d1d5db] bg-white p-3 text-right text-[9px] leading-relaxed text-[#1f2937]"
          >
            <div className="mb-2 border-b border-[#e5e7eb] pb-1.5 text-center">
              <h3 className="m-0 text-[12px] font-bold">بيانات الدفع</h3>
              <span className="text-[8px] text-[#6b7280]">PAYMENT DETAILS</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {INVOICE_PAYMENT_METHODS.map((method) => (
                <div
                  key={method.title}
                  className="invoice-payment-card break-inside-avoid rounded-md border border-[#d7e2ea] bg-[#f8fafc] p-2"
                >
                  <h4 className="m-0 mb-1 text-[9px] font-bold text-[#0B1E28]">{method.title}</h4>
                  <div className="flex flex-col gap-1">
                    {method.details.map((detail) => (
                      <div key={detail.label} className="flex items-start gap-1.5">
                        <span className="w-[43%] shrink-0 text-[7.5px] text-[#5b6c78]">{detail.label}</span>
                        <span dir="auto" className="min-w-0 flex-1 break-all text-left text-[8px] font-semibold text-[#102433]">
                          {detail.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="invoice-payment-instructions mt-2 rounded-md bg-[#e8fbfc] p-2">
              <h4 className="m-0 mb-1 text-[9px] font-bold text-[#102433]">
                تعليمات تأكيد الدفع | PAYMENT INSTRUCTIONS
              </h4>
              <ul className="m-0 list-inside list-disc space-y-0.5 p-0 text-[8px] text-[#334155]">
                {INVOICE_PAYMENT_INSTRUCTIONS.map((instruction) => (
                  <li key={instruction}>{instruction}</li>
                ))}
              </ul>
            </div>
            <p className="mb-0 mt-1.5 text-center text-[8.5px] font-bold">{INVOICE_PAYMENT_CLOSING}</p>
            <p dir="ltr" className="mb-0 mt-0.5 text-center text-[8px] text-[#6b7280]">
              {INVOICE_PAYMENT_POWERED_BY}
            </p>
          </section>
        </div>

        <div className="invoice-footer mt-2 border-t border-[#d7e2ea] pt-3">
          <div className="invoice-footer-row flex items-end justify-between" dir="rtl">
            <div className="flex flex-col items-start gap-2.5 text-right">
              <div className="rounded-lg p-0">
                <img
                  src="/assets/studio-logo-footer.png"
                  alt={invoiceCompanyConfig?.englishName || "Outwin Studio"}
                  className="h-[44px] w-auto object-contain"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <p className="m-0 text-[8.5px] text-[#5b6c78]">
                  الموقع الإلكتروني: {invoiceCompanyConfig?.website || "-"}
                </p>
                <p className="m-0 text-[8.5px] text-[#5b6c78]">
                  البريد الإلكتروني: {invoiceCompanyConfig?.email || "-"}
                </p>
                <p className="m-0 text-[8.5px] text-[#5b6c78]">
                  رقم الهاتف: {invoiceCompanyConfig?.phone || "-"}
                </p>
                <p className="m-0 text-[8.5px] text-[#5b6c78]">
                  السجل التجاري: {invoiceCompanyConfig?.commercial_registration || "-"}
                </p>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center text-center">
              <p className="mb-1.5 mt-0 text-[9px] font-bold text-[#102433]">
                توقيع المسؤول والختم الرسمي
              </p>
              <img
                src="/outwin-agency-stamp.png"
                alt="الختم الرسمي لوكالة Outwin"
                className="invoice-stamp h-[112px] w-[112px] object-contain"
              />
            </div>
          </div>
          <p className="mt-2 w-full text-left text-[8.5px] text-[#718096]">
            هذه الوثيقة صادرة إلكترونياً وتعتبر معتمدة دون توقيع يدوي في حال وجود الختم الرقمي.
          </p>
        </div>
      </div>
    </div>
  );
}
