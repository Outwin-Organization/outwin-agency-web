"use client";

import { useEffect, useMemo, useState } from "react";
import {Link} from "@/i18n/navigation";
import { Input } from "@/components/ui/input";
import { useInvoices, type InvoiceListRow } from "@/features/studio-admin/hooks/useInvoices";
import { useSearchBookingsAndInvoices } from "@/features/studio-admin/hooks/useSearchBookingsAndInvoices";
import { getPaymentStatusConfig } from "@/lib/studio-admin/payment-status";

const PAGE_SIZE = 10;
const ACTIVE_INVOICES_LIMIT = 50;
const ALL_FILTER = "all";

const PAYMENT_STATUS_FILTERS = [
  { key: ALL_FILTER, label: "الكل" },
  { key: "awaiting_payment", label: "بانتظار الدفع" },
  { key: "partial", label: "مدفوع جزئياً" },
  { key: "paid", label: "مدفوع" },
  { key: "cancelled", label: "ملغاة" },
  { key: "refunded", label: "مسترد" },
] as const;

const UNPAID_STATUSES = new Set(["draft", "sent", "awaiting_approval", "awaiting_payment", "unpaid"]);
const CANCELLED_STATUSES = new Set(["cancelled", "voided"]);

function matchesPaymentStatus(statusKey: string, filterKey: string): boolean {
  if (filterKey === ALL_FILTER) return true;
  if (filterKey === "awaiting_payment" || filterKey === "unpaid") {
    return UNPAID_STATUSES.has(statusKey);
  }
  if (filterKey === "cancelled") {
    return CANCELLED_STATUSES.has(statusKey);
  }
  return statusKey === filterKey;
}

type FilterOption = {
  key: string;
  label: string;
};

function invoiceTableHeaderContent() {
  return (
    <tr className="bg-studio-surface-container-high border-b border-studio-outline-variant">
      <th className="px-3 sm:px-6 py-4 font-bold text-xs sm:text-studio-label-md text-studio-primary uppercase tracking-wider whitespace-nowrap">
        رقم الفاتورة
      </th>
      <th className="px-3 sm:px-6 py-4 font-bold text-xs sm:text-studio-label-md text-studio-primary uppercase tracking-wider whitespace-nowrap">
        العميل
      </th>
      <th className="px-3 sm:px-6 py-4 font-bold text-xs sm:text-studio-label-md text-studio-primary uppercase tracking-wider whitespace-nowrap">
        الحجز المرتبط
      </th>
      <th className="px-3 sm:px-6 py-4 font-bold text-xs sm:text-studio-label-md text-studio-primary uppercase tracking-wider whitespace-nowrap">
        المبلغ النهائي
      </th>
      <th className="px-3 sm:px-6 py-4 font-bold text-xs sm:text-studio-label-md text-studio-primary uppercase tracking-wider whitespace-nowrap">
        الحالة
      </th>
      <th className="px-3 sm:px-6 py-4 font-bold text-xs sm:text-studio-label-md text-studio-primary uppercase tracking-wider whitespace-nowrap">
        تاريخ الإصدار
      </th>
      <th className="px-3 sm:px-6 py-4 font-bold text-xs sm:text-studio-label-md text-studio-primary uppercase tracking-wider text-left whitespace-nowrap">
        الإجراءات
      </th>
    </tr>
  );
}

function InvoiceRowCells({ invoice }: { invoice: InvoiceListRow }) {
  const statusConfig = getPaymentStatusConfig(invoice.payment_status_key);

  return (
    <>
      <td className="px-3 sm:px-6 py-4">
        <span className="font-mono font-bold text-xs sm:text-sm text-studio-on-surface">
          {invoice.invoice_number}
        </span>
      </td>
      <td className="px-3 sm:px-6 py-4">
        <span className="text-studio-body-md text-studio-on-surface block truncate max-w-[180px]">
          {invoice.customer_name}
        </span>
      </td>
      <td className="px-3 sm:px-6 py-4">
        <span className="text-studio-body-md text-studio-on-surface-variant block truncate max-w-[200px]">
          {invoice.booking_number || invoice.booking_label || "-"}
        </span>
      </td>
      <td className="px-3 sm:px-6 py-4">
        <span className="text-studio-body-md font-bold text-studio-on-surface whitespace-nowrap">
          {invoice.total_amount.toLocaleString("ar-EG", { maximumFractionDigits: 2 })} جنيه
        </span>
      </td>
      <td className="px-3 sm:px-6 py-4">
        <span
          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[12px] font-bold whitespace-nowrap border ${statusConfig.classes.bg} ${statusConfig.classes.text} ${statusConfig.classes.border}`}
        >
          {statusConfig.icon && (
            <span className="material-symbols-outlined text-[14px]">{statusConfig.icon}</span>
          )}
          {statusConfig.label}
        </span>
      </td>
      <td className="px-3 sm:px-6 py-4">
        <span className="text-studio-body-md text-studio-on-surface-variant whitespace-nowrap">
          {invoice.issue_date}
        </span>
      </td>
      <td className="px-3 sm:px-6 py-4 text-left whitespace-nowrap">
        <Link
          href={`/invoices/${invoice.id}/preview`}
          className="text-studio-primary hover:bg-studio-primary/10 px-3 py-1.5 rounded-lg text-studio-body-md transition-all inline-flex items-center gap-1.5 group-hover:scale-105"
        >
          <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
          <span>عرض/تنزيل PDF</span>
        </Link>
      </td>
    </>
  );
}

function InvoiceSearch() {
  const [query, setQuery] = useState("");
  const { invoices, isLoading, isFetching } = useSearchBookingsAndInvoices(query, query.trim().length > 0);
  const hasQuery = query.trim().length > 0;

  return (
    <div className="rounded-2xl border border-studio-outline-variant bg-studio-surface-container/70 p-4 space-y-3">
      <div className="relative flex-1">
        <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-studio-on-surface-variant text-[18px]">
          search
        </span>
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-11 rounded-xl bg-studio-surface-container-high pr-10 pl-10 text-studio-on-surface"
          placeholder="بحث عن فاتورة برقم الفاتورة (يشمل الفواتير النشطة والمؤرشفة)..."
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-studio-on-surface-variant hover:text-studio-on-surface"
            aria-label="مسح البحث"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        ) : isFetching ? (
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-studio-primary animate-spin text-[18px]">
            progress_activity
          </span>
        ) : null}
      </div>

      {hasQuery && (
        <div className="rounded-xl border border-studio-outline-variant/60 bg-studio-surface-container-high/60 overflow-hidden shadow-lg">
          {isLoading ? (
            <div className="px-4 py-5 text-center text-studio-on-surface-variant">جارٍ البحث في كافة الفواتير...</div>
          ) : invoices.length === 0 ? (
            <div className="px-4 py-5 text-center text-studio-on-surface-variant">لا توجد فواتير مطابقة للبحث.</div>
          ) : (
            <div className="divide-y divide-studio-outline-variant/50">
              {invoices.map((invoice) => {
                const statusConfig = getPaymentStatusConfig(invoice.status);
                return (
                  <Link
                    key={invoice.id}
                    href={`/invoices/${invoice.id}/preview`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 px-4 py-3 text-right hover:bg-studio-surface-container-highest transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-studio-primary">
                          {invoice.number}
                        </span>
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded-full border ${statusConfig.classes.bg} ${statusConfig.classes.text} ${statusConfig.classes.border}`}
                        >
                          {statusConfig.label}
                        </span>
                      </div>
                      <span className="block truncate text-sm text-studio-on-surface mt-0.5">
                        {invoice.customerName} — {invoice.amount}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-studio-on-surface-variant whitespace-nowrap">
                        {invoice.date}
                      </span>
                      <span className="material-symbols-outlined text-studio-primary text-[20px]">
                        open_in_new
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function InvoicesPage() {
  const { invoices, isLoading, isError, refetchInvoices } = useInvoices();
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>(ALL_FILTER);
  const [currentPage, setCurrentPage] = useState(1);

  const paymentStatusOptions = useMemo<readonly FilterOption[]>(
    () => PAYMENT_STATUS_FILTERS,
    []
  );

  // Take the first 50 active invoices
  const activeInvoices = useMemo(
    () => invoices.slice(0, ACTIVE_INVOICES_LIMIT),
    [invoices]
  );

  const archivedCount = Math.max(0, invoices.length - ACTIVE_INVOICES_LIMIT);

  // Apply payment status filter on active invoices
  const filteredInvoices = useMemo(
    () =>
      activeInvoices.filter((inv) =>
        matchesPaymentStatus(inv.payment_status_key, paymentStatusFilter)
      ),
    [activeInvoices, paymentStatusFilter]
  );

  const totalPages = Math.max(1, Math.ceil(filteredInvoices.length / PAGE_SIZE));

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

  const paginatedInvoices = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredInvoices.slice(startIndex, startIndex + PAGE_SIZE);
  }, [currentPage, filteredInvoices]);

  const visibleStart = filteredInvoices.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const visibleEnd =
    filteredInvoices.length === 0
      ? 0
      : Math.min(currentPage * PAGE_SIZE, filteredInvoices.length);

  return (
    <div className="p-studio_gutter pb-12 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-studio-outline-variant/40">
        <div>
          <h1 className="text-studio-headline-lg font-studio-headline-lg text-studio-on-surface tracking-tight font-bold">
            إدارة الفواتير
          </h1>
          <p className="text-studio-body-md text-studio-on-surface-variant mt-1">
            عرض أحدث 50 فاتورة نشطة، مع إمكانية البحث والوصول للفواتير المؤرشفة
          </p>
        </div>
      </div>

      {/* Invoice Search Bar */}
      <InvoiceSearch />

      {/* Table Container */}
      <div className="bg-studio-surface-container/60 backdrop-blur-md border border-studio-outline-variant rounded-2xl overflow-hidden shadow-2xl">
        {/* Table Filters Header */}
        <div className="border-b border-studio-outline-variant/50 px-4 sm:px-6 py-4 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface font-semibold">
                الفواتير النشطة (أحدث 50)
              </h2>
            </div>
            <div className="flex items-center gap-3 text-sm text-studio-on-surface-variant">
              <span>إجمالي النتائج: {filteredInvoices.length}</span>
              {archivedCount > 0 && (
                <span className="bg-studio-surface-container-high border border-studio-outline-variant text-studio-on-surface-variant text-xs px-2.5 py-1 rounded-full">
                  +{archivedCount} في الأرشيف
                </span>
              )}
            </div>
          </div>

          {/* Payment Status Filter Buttons */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-studio-on-surface-variant">حالة الدفع</p>
            <div className="flex gap-2 overflow-x-auto pb-1 studio-scrollbar">
              {paymentStatusOptions.map((option) => {
                const isActive = option.key === paymentStatusFilter;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => {
                      setPaymentStatusFilter(option.key);
                      setCurrentPage(1);
                    }}
                    className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${isActive
                      ? "border-studio-primary bg-studio-primary text-studio-on-primary"
                      : "border-studio-outline-variant bg-studio-surface-container-high text-studio-on-surface hover:border-studio-primary/40 hover:text-studio-primary"
                      }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Invoices Table */}
        {isLoading ? (
          <div className="px-6 py-16 text-center text-studio-on-surface-variant">
            <span className="material-symbols-outlined text-[32px] animate-spin text-studio-primary mb-2 block">
              progress_activity
            </span>
            جارِ تحميل الفواتير...
          </div>
        ) : isError ? (
          <div role="alert" className="flex flex-col items-center gap-3 px-6 py-16 text-center text-studio-on-surface-variant">
            <p>تعذر تحميل الفواتير. تحقق من الاتصال وحاول مرة أخرى.</p>
            <button
              type="button"
              onClick={() => refetchInvoices()}
              className="rounded-xl border border-studio-outline-variant px-4 py-2 text-sm text-studio-on-surface transition-colors hover:border-studio-primary/50 hover:text-studio-primary"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : paginatedInvoices.length === 0 ? (
          <div className="px-6 py-16 text-center text-studio-on-surface-variant">
            لا توجد فواتير مطابقة لهذا الفلتر.
          </div>
        ) : (
          <div className="overflow-x-auto studio-scrollbar">
            <table className="w-full min-w-[760px] lg:min-w-[980px] text-right border-collapse">
              <thead>
                {invoiceTableHeaderContent()}
              </thead>
              <tbody className="divide-y divide-studio-outline-variant/30">
                {paginatedInvoices.map((invoice) => (
                  <tr
                    key={invoice.id}
                    className="border-b border-studio-outline-variant/50 hover:bg-studio-surface-container-high/40 transition-colors group"
                  >
                    <InvoiceRowCells invoice={invoice} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="px-4 sm:px-6 py-4 bg-studio-surface-container-highest/30 flex flex-col gap-3 border-t border-studio-outline-variant md:flex-row md:items-center md:justify-between">
          <span className="text-studio-label-md text-studio-on-surface-variant">
            {isLoading
              ? "جارِ تحميل الفواتير..."
              : `عرض ${visibleStart}-${visibleEnd} من ${filteredInvoices.length} فاتورة نشطة`}
          </span>

          <div className="flex items-center gap-2 self-end md:self-auto">
            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              disabled={currentPage === 1 || isLoading}
              className="inline-flex items-center gap-1 rounded-xl border border-studio-outline-variant bg-studio-surface-container px-3 py-2 text-sm text-studio-on-surface transition-colors hover:border-studio-primary/50 hover:text-studio-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              السابق
            </button>

            <span className="min-w-[88px] text-center text-sm text-studio-on-surface-variant">
              صفحة {currentPage} من {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
              disabled={currentPage >= totalPages || isLoading}
              className="inline-flex items-center gap-1 rounded-xl border border-studio-outline-variant bg-studio-surface-container px-3 py-2 text-sm text-studio-on-surface transition-colors hover:border-studio-primary/50 hover:text-studio-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              التالي
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

