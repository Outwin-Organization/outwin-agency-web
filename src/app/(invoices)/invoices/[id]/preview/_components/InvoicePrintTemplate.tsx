import Image from "next/image";
import type { InvoiceDetail } from "@/features/studio-admin/hooks/useInvoice";
import {
  buildBookingRequirementsSummary,
  readBookingRequirementsSnapshot,
} from "@/lib/booking/requirements-snapshot";
import { invoiceCompanyConfig } from "@/lib/studio-admin/invoice-company-config";
import {
  formatSpaceDisplay,
  formatSetupDisplay,
  invoiceItemDetails,
  invoiceItemTitle,
  invoiceItemUnit,
  invoiceItemUnitPrice,
} from "@/lib/studio-admin/invoice-item-display";
import { INVOICE_TERMS } from "@/lib/studio-admin/invoice-terms";
import { formatOutdoorLocation } from "@/lib/studio-admin/outdoor-location";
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



function bookingLocationText(invoice?: InvoiceDetail, setupLabel?: string | null): string {
  if (!invoice?.booking) return "-";

  const outdoorLocation = formatOutdoorLocation(invoice.booking);
  if (outdoorLocation) return outdoorLocation;

  const spaceLabel = invoice.booking.space_name || formatSpaceDisplay(invoice.booking.space_type);
  const setupText = formatSetupDisplay(setupLabel || invoice.booking.setup_name || invoice.booking.setup_type);
  return [spaceLabel, setupText].filter(Boolean).join(" / ") || "استوديو";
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
  const subtotal = Number(invoice?.subtotal || 0);
  const discountAmount = Number(invoice?.discount_amount || 0);
  const totalAmount = Number(
    invoice?.total_amount || Math.max(subtotal - discountAmount, 0)
  );
  const discountPercent = subtotal > 0 ? (discountAmount / subtotal) * 100 : 0;
  const summary = invoice?.booking
    ? buildBookingRequirementsSummary(readBookingRequirementsSnapshot(invoice.booking))
    : null;
  const sessionName = summary?.sessionLabel ?? "-";
  const locationText = bookingLocationText(invoice, summary?.setupLabel);
  const bookingStatus = getBookingStatusConfig(invoice?.booking?.booking_statuses?.status_key ?? "pending");
  const bookingTime = invoice?.booking?.time_slot_start && invoice?.booking?.time_slot_end
    ? `${invoice.booking.time_slot_start} - ${invoice.booking.time_slot_end}`
    : "-";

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
    <div id={containerId} className="space-y-0.5 bg-white">
      <div
        style={{
          pageBreakAfter: "always",
          breakAfter: "page",
        }}
        dir="rtl"
        className="invoice-page w-[210mm] min-h-[297mm] overflow-visible p-[34px] bg-[#f7fbff] text-[#102433] rounded-xl shadow-xl flex flex-col justify-between box-border font-arabic"
      >
        <div>
          <div className="mb-[18px] rounded-lg bg-[#001522] p-[18px] text-[#cbe6fc]">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-right font-mono text-[21px] font-bold">
                  {invoiceCompanyConfig?.englishName || "Outwin Studio"}
                </h1>
                <p className="mt-1 text-right text-[10px] text-[#bcc9c9]">
                  {invoiceCompanyConfig?.website || ""}
                </p>
              </div>
              <div>
                <h2 className="dir-rtl text-right text-[23px] font-bold">
                  فاتورة خدمات
                </h2>
                <p className="dir-rtl mt-1 text-right text-[10px] text-[#bcc9c9]">
                  رقم الفاتورة: {invoice?.invoice_number || "-"}
                </p>
              </div>
            </div>
          </div>

          <div className="mb-3.5 grid grid-cols-3 gap-2.5">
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
                تاريخ الفاتورة
              </span>
              <span className="mt-[4px] block text-[11px] font-bold text-white">
                {invoice?.booking?.booking_date || "-"}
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
          </div>

          <div className="dir-rtl mb-3.5 grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <div className="rounded-lg border border-[#d7e2ea] bg-white p-2.5 text-right">
                <span className="block text-[9px] text-[#5b6c78]">
                  المساحة / القاعة
                </span>
                <span className="mt-0.5 block text-[11px] font-bold text-[#102433]">
                  {locationText}
                </span>
              </div>
              <div className="rounded-lg border border-[#d7e2ea] bg-white p-2.5 text-right">
                <span className="block text-[9px] text-[#5b6c78]">
                  الباقة المختارة
                </span>
                <span className="mt-0.5 block text-[11px] font-bold text-[#102433]">
                  {sessionName}
                </span>
                {summary?.setupLabel ? (
                  <span className="mt-1 block text-[9px] text-[#5b6c78]">
                    السيت أب: {summary.setupLabel}
                  </span>
                ) : null}
                {summary?.sessionDetailsText ? (
                  <span className="mt-1 block text-[9px] text-[#5b6c78]">
                    {summary.sessionDetailsText}
                  </span>
                ) : null}
              </div>
              <div className="rounded-lg border border-[#d7e2ea] bg-white p-2.5 text-right">
                <span className="block text-[9px] text-[#5b6c78]">
                  تاريخ الجلسة
                </span>
                <span className="mt-0.5 block text-[11px] font-bold text-[#102433]">
                  {invoice?.booking?.booking_date || "-"}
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

            <div className="flex flex-col gap-2">
              <div className="rounded-lg border border-[#d7e2ea] bg-white p-2.5 text-right">
                <span className="block text-[9px] text-[#5b6c78]">
                  اسم العميل
                </span>
                <span className="mt-0.5 block text-[11px] font-bold text-[#102433]">
                  {invoice?.customer?.full_name || "عميل غير محدد"}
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
                  <th className="w-[8%] border-l border-[#1B2F3B] p-2 text-center">
                    العملة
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
                        {invoiceItemDetails(item) ? (
                          <span className="block text-[8px] text-[#718096]">
                            {invoiceItemDetails(item)}
                          </span>
                        ) : null}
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
                      <td className="border-l border-t border-[#d7e2ea] p-2 text-center">
                        جنيه
                      </td>
                      <td className="border-t border-[#d7e2ea] p-2 text-center">
                        {Number(item?.total_price || 0).toFixed(0)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="p-3 text-center text-slate-400">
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
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#69d7da]" />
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
        className="invoice-page box-border flex min-h-[297mm] w-[210mm] flex-col justify-between overflow-visible rounded-xl bg-[#f7fbff] p-[32px] text-[#102433] shadow-xl"
      >
        <div>
          <div
            dir="rtl"
            className="terms-and-conditions-container rounded border border-[#d1d5db] bg-[#f9fafb] p-4 text-right text-[11px] leading-[1.6] text-[#1f2937]"
          >
            <div className="mb-3 border-b border-[#e5e7eb] pb-2 text-center">
              <h3 className="m-0 text-[14px] font-bold">الشروط والأحكام</h3>
              <span className="text-[10px] text-[#6b7280]">
                Terms &amp; Conditions
              </span>
            </div>
            {INVOICE_TERMS.map((term, index) => (
              <div
                key={term.title}
                className={index === INVOICE_TERMS.length - 1 ? "mb-0" : "mb-[10px]"}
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
        </div>

        <div className="mt-2 border-t border-[#d7e2ea] pt-3">
          <div className="flex items-end justify-between">
            <div className="space-y-1 text-right">
              <h2 className="font-mono text-[12px] font-bold text-[#001522]">
                {invoiceCompanyConfig?.englishName || "Outwin Studio"}
              </h2>
              <p className="text-[8.5px] text-[#5b6c78]">
                الموقع الإلكتروني: {invoiceCompanyConfig?.website || "-"}
              </p>
              <p className="text-[8.5px] text-[#5b6c78]">
                البريد الإلكتروني: {invoiceCompanyConfig?.email || "-"}
              </p>
              <p className="text-[8.5px] text-[#5b6c78]">
                رقم الهاتف: {invoiceCompanyConfig?.phone || "-"}
              </p>
              <p className="text-[8.5px] text-[#5b6c78]">
                السجل التجاري: {invoiceCompanyConfig?.commercial_registration || "-"}
              </p>
            </div>

            <div className="flex flex-col items-center">
              <p className="mb-1.5 text-[9px] font-bold text-[#001522]">
                توقيع المسؤول والختم الرسمي
              </p>
              <div className="relative flex h-[95px] w-[95px] items-center justify-center">
                <Image
                  src="/invoice-stamp.png"
                  alt="Stamp"
                  width={95}
                  height={95}
                  className="object-contain opacity-95"
                />
              </div>
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-between border-t border-dashed border-[#d7e2ea] pt-2.5 text-[8.5px] text-[#718096]">
            <span>{"We don't compete. We Outwin."}</span>
            <span>
              هذه الوثيقة صادرة إلكترونياً وتعتبر معتمدة دون توقيع يدوي في حال وجود الختم الرقمي.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
