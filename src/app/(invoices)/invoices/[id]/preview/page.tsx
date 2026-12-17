"use client";

import { use, useEffect, useRef, useState } from "react";
import { downloadInvoiceAsPdf, printInvoicePdf } from "@/lib/download-invoice";
import { getInvoiceDownloadFileName } from "@/lib/studio-admin/invoice-file-name";
import { useInvoice, type InvoiceDetail } from "@/features/studio-admin/hooks/useInvoice";
import { useInvoices } from "@/features/studio-admin/hooks/useInvoices";
import { InvoiceDraftEditor } from "@/features/studio-admin/components/InvoiceDraftEditor";
import type { InvoiceDraftPreview } from "@/lib/studio-admin/invoice-draft-preview";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { useCurrentProfile } from "@/features/auth/hooks/useCurrentProfile";
import { InvoiceSidebar } from "./_components/InvoiceSidebar";
import { InvoicePrintTemplate } from "./_components/InvoicePrintTemplate";

function bookingNeedsItemRegeneration(invoice: InvoiceDetail | undefined): boolean {
    if (!invoice?.booking) return false;
    return invoice.requirements_provenance.requires_regeneration;
}
export default function InvoicePreviewPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {

    const { id } = use(params)
    const router = useRouter();
    const { canManageStudio } = useCurrentProfile();
    const { invoice, isLoading, isError, refetchInvoice } = useInvoice(id);
    const { openInvoice, isOpeningInvoice } = useInvoices();
    const regenerationStarted = useRef<string | null>(null);

    const [isDownloading, setIsDownloading] = useState(false);
    const [draftPreview, setDraftPreview] = useState<InvoiceDraftPreview | null>(null);
    const containerId = "printable-invoice";

    useEffect(() => {
        if (!canManageStudio || !invoice?.id) return;

        if (!bookingNeedsItemRegeneration(invoice)) {
            if (regenerationStarted.current === invoice.id) {
                regenerationStarted.current = null;
            }
            return;
        }

        if (regenerationStarted.current === invoice.id) return;

        regenerationStarted.current = invoice.id;
        const discount = invoice.subtotal > 0 ? (invoice.discount_amount / invoice.subtotal) * 100 : 0;
        openInvoice({
            booking_id: invoice.booking.id,
            base_price: invoice.subtotal,
            discount_amount: invoice.discount_amount,
            total_amount: invoice.total_amount,
            deposit_required: invoice.deposit_required,
            amount_paid: invoice.amount_paid,
            balance_due: invoice.balance_due,
            discount,
            amount: invoice.total_amount,
        });
    }, [invoice, openInvoice, canManageStudio]);

    if (isError && !invoice) {
        return (
            <main className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#03111b] px-6 text-center text-white">
                <p role="alert">تعذر تحميل الفاتورة. تحقق من صلاحية الوصول والاتصال ثم حاول مرة أخرى.</p>
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={() => refetchInvoice()}
                        className="rounded-xl border border-white/20 px-4 py-2 text-sm hover:bg-white/10"
                    >
                        إعادة المحاولة
                    </button>
                    <button
                        type="button"
                        onClick={() => router.push("/invoices")}
                        className="rounded-xl border border-white/20 px-4 py-2 text-sm hover:bg-white/10"
                    >
                        العودة للفواتير
                    </button>
                </div>
            </main>
        );
    }

    if (isLoading || isOpeningInvoice || !invoice) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-[#03111b] text-white">
                <div id={containerId}>جاري تحميل الفاتورة...</div>
            </main>
        );
    }

    const previewInvoice = draftPreview ? { ...invoice, ...draftPreview } : invoice;

    const handleDownload = async () => {
        if (!invoice?.id || isDownloading) return;

        setIsDownloading(true);
        const toastId = toast.loading("جاري تجهيز وتنزيل ملف الـ PDF...");

        try {
            await downloadInvoiceAsPdf(
                String(invoice.id),
                getInvoiceDownloadFileName(
                    [
                        invoice.booking?.customer_name,
                        invoice.customer?.registered_full_name,
                        invoice.customer?.full_name,
                    ],
                    invoice.invoice_number || `invoice-${invoice.id}`,
                ),
            );
            toast.success("تم تنزيل الفاتورة بنجاح", { id: toastId });
        } catch (error) {
            console.error("Failed to download PDF:", error);
            toast.error("حدث خطأ أثناء تنزيل الفاتورة، يرجى المحاولة لاحقاً", {
                id: toastId,
            });
        } finally {
            setIsDownloading(false);
        }
    };

    const handlePrint = async () => {
        try {
            await printInvoicePdf(String(invoice.id));
        } catch (error) {
            console.error("Failed to prepare invoice for printing:", error);
            toast.error("حدث خطأ أثناء تجهيز الفاتورة للطباعة");
        }
    };

    const handleSendWhatsapp = () => {
        const phone = invoice?.customer?.whatsapp_number?.replace(/\D/g, "");

        if (!phone) return;

        const formattedPhone = phone.startsWith("0") ? `2${phone}` : phone;

        const text = encodeURIComponent(
            `مرحباً ${invoice?.customer?.full_name ?? ""}

  رابط فاتورتك من Outwin Studio:
  ${window.location.href}`
        );

        window.open(
            `https://wa.me/${formattedPhone}?text=${text}`,
            "_blank",
            "noopener,noreferrer"
        );
    };


    return (
        <>
            <style jsx global>{`
        @media print {
          html,
          body {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
            height: auto !important;
          }

          .no-print,
          aside,
          header,
          footer,
          button,
          [class*="ReactQueryDevtools"],
          [aria-label*="Query"],
          div[style*="z-index: 99999"],
          div[style*="z-index: 9999"] {
            display: none !important;
          }

          main {
            display: block !important;
            background: #ffffff !important;
            padding: 0 !important;
            margin: 0 !important;
            min-height: auto !important;
          }

          main > div,
          section > div {
            padding: 0 !important;
            margin: 0 !important;
            gap: 0 !important;
          }

          section {
            background: transparent !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 !important;
            max-height: none !important;
            overflow: visible !important;
          }

          #${containerId} {
            width: 210mm !important;
            max-width: 210mm !important;
            min-height: 0 !important;
            height: auto !important;
            max-height: none !important;
            margin: 0 auto !important;
            padding: 0 !important;
            box-shadow: none !important;
            box-sizing: border-box !important;
            page-break-after: avoid !important;
            page-break-inside: auto !important;
            break-inside: auto !important;
            overflow: visible !important;
          }

          #${containerId} .invoice-items-table,
          #${containerId} .invoice-items-table tr {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }

        }
      `}</style>

            <main className="min-h-screen bg-[#03111b] text-white flex gap-6">
                <div className="flex w-full flex-col items-center gap-6 p-6">
                    <div className="no-print flex w-full items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={() => router.push("/bookings")}
                            className="inline-flex items-center rounded-xl border border-studio-outline-variant bg-studio-surface-container/80 px-4 py-2 text-sm font-medium text-studio-on-surface transition hover:bg-studio-surface-container-high"
                        >
                            الرجوع
                        </button>
                        <div className="text-sm text-studio-on-surface-variant">
                            معاينة الفاتورة
                        </div>
                    </div>
                    {canManageStudio && (
                        <InvoiceDraftEditor invoice={invoice} onPreviewChange={setDraftPreview} />
                    )}
                    <section className="flex-1 w-full min-w-0 bg-[#051824] rounded-2xl border border-[#102a3a] p-6 overflow-y-auto max-h-[calc(100vh-3rem)] flex justify-center items-start scrollbar-thin scrollbar-thumb-[#102a3a] scrollbar-track-transparent">
                        <div className="py-4">
                            <InvoicePrintTemplate
                                invoice={previewInvoice}
                                containerId={containerId}
                            />
                        </div>
                    </section>
                </div>

                <InvoiceSidebar
                    invoice={previewInvoice}
                    isDownloading={isDownloading}
                    onPrint={handlePrint}
                    onDownload={handleDownload}
                    onSendWhatsapp={handleSendWhatsapp}
                />
            </main>
        </>
    );
}
