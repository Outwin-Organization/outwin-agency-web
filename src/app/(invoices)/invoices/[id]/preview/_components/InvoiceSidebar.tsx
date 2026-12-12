"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import type { InvoiceDetail } from "@/features/studio-admin/hooks/useInvoice";
import { formatOutdoorLocation } from "@/lib/studio-admin/outdoor-location";
import { invoiceCompanyConfig } from "@/lib/studio-admin/invoice-company-config";
import { getBookingStatusConfig } from "@/lib/studio-admin/booking-status";
import {
    buildBookingRequirementsSummary,
    readBookingRequirementsSnapshot,
} from "@/lib/booking/requirements-snapshot";

interface InvoiceSidebarProps {
    invoice?: InvoiceDetail;
    isDownloading: boolean;
    onPrint?: () => void;
    onDownload: () => void;
    onSendWhatsapp: () => void;
}

export function InvoiceSidebar({
    invoice,
    isDownloading,
    onPrint,
    onDownload,
    onSendWhatsapp,
}: InvoiceSidebarProps) {
    const [showBookingDetails, setShowBookingDetails] = useState(true);
    const locale = useLocale();
    const currency = invoiceCompanyConfig?.currency ?? "ج.م";
    const summary = invoice?.booking
        ? buildBookingRequirementsSummary(readBookingRequirementsSnapshot(invoice.booking))
        : null;
    const bookingStatus = getBookingStatusConfig(invoice?.booking?.booking_statuses?.status_key ?? "pending");
    const spaceLabel = invoice?.booking ? formatOutdoorLocation(invoice.booking) || invoice.booking.space_name || "الأستوديو الرئيسي" : "الأستوديو الرئيسي";
    const bookingDate = invoice?.booking?.booking_date || "-";
    const bookingTime = invoice?.booking?.time_slot_start && invoice?.booking?.time_slot_end
        ? `${invoice.booking.time_slot_start} - ${invoice.booking.time_slot_end}`
        : "-";
    const details = summary?.lines ?? [];

    const handlePrint = () => {
        if (onPrint) {
            onPrint();
            return;
        }
        window.open(`/${locale}/invoices/${invoice?.id}/print`, "_blank");
    };

    return (
        <aside className="no-print w-[320px] min-h-screen flex flex-col gap-4">
            <div className="bg-[#051824] h-full border-l border-[#102a3a] p-5 flex flex-col gap-4">
                <div className="text-right">
                    <span className="text-[10px] text-[#69d7da] font-mono tracking-wider font-bold block mb-1">
                        OUTWIN STUDIO
                    </span>
                    <h2 className="text-2xl font-bold">فاتورة خدمات</h2>
                    <p className="text-xs text-slate-400 mt-0.5">{invoice?.invoice_number || "INV-0000"}</p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowBookingDetails((current) => !current)}
                    className="w-full rounded-xl border border-[#143245] bg-[#0b2230] px-3 py-2 text-right text-xs font-bold text-[#69d7da] transition hover:bg-[#102a3a]"
                >
                    {showBookingDetails ? "إخفاء تفاصيل الحجز" : "إظهار تفاصيل الحجز"}
                </button>

                <div className="flex flex-col gap-3 mt-2">
                    <div className="bg-[#0b2230] rounded-xl p-3 border border-[#143245]">
                        <span className="text-[10px] text-slate-400 block mb-1">العميل</span>
                        <span className="text-sm font-bold text-[#69d7da]">
                            {invoice?.customer?.full_name || "عميل غير محدد"}
                        </span>
                    </div>

                    <div className="bg-[#0b2230] rounded-xl p-3 border border-[#143245]">
                        <span className="text-[10px] text-slate-400 block mb-1">المساحة</span>
                        <span className="text-sm font-bold text-[#69d7da]">{spaceLabel}</span>
                    </div>

                    <div className="bg-[#0b2230] rounded-xl p-3 border border-[#143245]">
                        <span className="text-[10px] text-slate-400 block mb-1">الخدمة</span>
                        <span className="text-sm font-bold text-[#69d7da]">
                            {summary?.lines.find((line) => line.key === "service")?.value ?? invoice?.booking?.service_type ?? "-"}
                        </span>
                    </div>

                    <div className="bg-[#0b2230] rounded-xl p-3 border border-[#143245]">
                        <span className="text-[10px] text-slate-400 block mb-1">الباقة</span>
                        <span className="text-sm font-bold text-[#69d7da] break-words leading-6">
                            {summary?.sessionLabel || "-"}
                        </span>
                        {summary?.sessionDetailsText ? (
                            <span className="mt-1 block text-xs text-slate-300 leading-6">
                                {summary.sessionDetailsText}
                            </span>
                        ) : null}
                    </div>

                    <div className="bg-[#0b2230] rounded-xl p-3 border border-[#143245]">
                        <span className="text-[10px] text-slate-400 block mb-1">حالة الحجز</span>
                        <span className={`text-sm font-bold ${bookingStatus.classes.text}`}>{bookingStatus.label}</span>
                    </div>

                    <div className="bg-[#0b2230] rounded-xl p-3 border border-[#143245]">
                        <span className="text-[10px] text-slate-400 block mb-1">الموعد</span>
                        <span className="text-sm font-bold text-[#69d7da]">{bookingDate}</span>
                        <span className="mt-1 block text-xs text-slate-300">{bookingTime}</span>
                    </div>

                    <div className="bg-[#0b2230] rounded-xl p-3 border border-[#143245]">
                        <span className="text-[10px] text-slate-400 block mb-1">الإجمالي</span>
                        <span className="text-base font-bold text-[#69d7da]">
                            {`${currency} ${(invoice?.total_amount || 0).toFixed(0)}`}
                        </span>
                    </div>
                </div>

                {showBookingDetails ? (
                    <div className="rounded-xl border border-[#143245] bg-[#0b2230] p-3 text-right">
                        <span className="mb-2 block text-[10px] font-bold text-slate-400">تفاصيل إضافية</span>
                        <div className="flex flex-col gap-2 text-xs text-slate-300">
                            {details.map((line) => (
                                <div key={line.key} className="flex flex-col gap-0.5 rounded-lg bg-[#102a3a] px-3 py-2">
                                    <span className="text-slate-400">{line.label}</span>
                                    <span className="font-bold text-[#69d7da] break-words">{line.value}</span>
                                    {line.priceText ? <span className="text-[11px] text-slate-400">{line.priceText}</span> : null}
                                </div>
                            ))}
                        </div>
                    </div>
                ) : null}

                <div className="flex flex-col gap-2.5 mt-3">
                    <button
                        onClick={handlePrint}
                        className="w-full py-2.5 bg-[#102a3a] text-slate-300 rounded-xl text-xs font-bold hover:bg-[#18394e] hover:text-white transition"
                    >
                        طباعة PDF
                    </button>

                    <button
                        onClick={onDownload}
                        disabled={isDownloading}
                        className="w-full py-2.5 bg-[#69d7da] text-[#001522] rounded-xl text-xs font-bold hover:bg-[#52c4c7] transition disabled:opacity-50"
                    >
                        {isDownloading ? "جاري التحميل..." : "تحميل PDF"}
                    </button>

                    <button
                        onClick={onSendWhatsapp}
                        className="w-full py-2.5 bg-[#69d7da] text-[#001522] rounded-xl text-xs font-bold hover:bg-[#52c4c7] transition"
                    >
                        ارسال عبر واتساب
                    </button>
                </div>
            </div>
        </aside>
    );
}
