"use client";

import { forwardRef, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { useCurrentProfile } from "@/features/auth/hooks/useCurrentProfile";
import {Link} from "@/i18n/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { TableVirtuoso, type TableComponents } from "react-virtuoso";
import { BookingsStats } from "@/components/studio/bookings/BookingsStats";
import { BookingDetailModal } from "@/components/studio/bookings/BookingDetailModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import useBooking from "@/features/studio-admin/hooks/use-booking";
import useService from "@/features/studio-admin/hooks/use-service";
import useSpace from "@/features/studio-admin/hooks/use-space";
import { usePaymentStatuses } from "@/features/studio-admin/hooks/usePaymentStatuses";
import { useSearchBookingsAndInvoices } from "@/features/studio-admin/hooks/useSearchBookingsAndInvoices";
import { confirmationMethodLabel } from "@/lib/booking/confirmation-method";
import type { Booking } from "@/lib/schemas/booking.schema";
import { getBookingStatusConfig, type BookingStatusKey } from "@/lib/studio-admin/booking-status";
import { getPaymentStatusConfig, type InvoicePaymentStatusKey } from "@/lib/studio-admin/payment-status";
import { buildWaMeLink } from "@/lib/studio-admin/whatsapp";
import { formatSlotRange12h } from "@/lib/booking/formatters/format-time";
import { formatSpaceDisplay } from "@/lib/studio-admin/invoice-item-display";

const PAGE_SIZE = 10;
const ALL_FILTER = "all";
const BOOKING_STATUS_FILTERS = ["pending", "under_review", "confirmed", "completed", "cancelled", "expired"] as const satisfies readonly BookingStatusKey[];
const PAYMENT_STATUS_FILTERS = ["unpaid", "partial", "paid", "refunded"] as const satisfies readonly InvoicePaymentStatusKey[];
const BOOKING_CATALOG_FALLBACK_LABELS: Record<string, string> = {
  photographer_rental: "تأجير للمصورين",
  space_only: "مساحة فقط",
  space_and_equipment: "مساحة + معدات الاستوديو",
  outdoor: "تصوير خارجي",
};

type BookingWithSpace = Booking & {
  space_name_ar?: string | null;
};

type FilterOption = {
  key: string;
  label: string;
};

function catalogText(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function catalogRecordMatches(record: Record<string, unknown>, selectedId: string): boolean {
  return [record.id, record.service_key, record.space_key].some((candidate) => catalogText(candidate) === selectedId);
}

function resolveCatalogLabel(items: unknown[] | undefined, id: string | null | undefined, labelKey: string): string {
  const selectedId = catalogText(id);
  if (!selectedId) return "-";

  const match = items
    ?.map((entry) => entry as Record<string, unknown>)
    .find((entry) => catalogRecordMatches(entry, selectedId));

  return catalogText(match?.[labelKey]) ?? BOOKING_CATALOG_FALLBACK_LABELS[selectedId] ?? selectedId;
}

function spaceLabel(booking: BookingWithSpace) {
  return booking.space_name ?? booking.space_name_ar ?? formatSpaceDisplay(booking.space_type);
}

function serviceLabel(booking: Booking, services: unknown[] | undefined) {
  return booking.service_name ?? resolveCatalogLabel(services, booking.service_type, "service_name_ar");
}

function bookingStatusKey(booking: Booking): BookingStatusKey {
  return (booking.booking_statuses?.status_key as BookingStatusKey | undefined) ?? "pending";
}

function paymentStatusKey(
  booking: Booking,
  paymentStatusKeysById: Map<string, InvoicePaymentStatusKey>
): InvoicePaymentStatusKey {
  const statusId = booking.payment_status_id ?? "";
  return paymentStatusKeysById.get(statusId) ?? "unpaid";
}

function formatTimeRange(booking: Booking) {
  const start = booking.time_slot_start?.slice(0, 5) ?? "";
  const end = booking.time_slot_end?.slice(0, 5) ?? "";
  return start && end ? formatSlotRange12h(start, end) : "-";
}

function bookingTableHeaderContent() {
  return (
    <tr className="bg-studio-surface-container-high border-b border-studio-outline-variant">
      <th className="px-3 sm:px-4 py-4 text-xs font-bold text-studio-primary uppercase whitespace-nowrap">رقم الحجز</th>
      <th className="px-3 sm:px-4 py-4 text-xs font-bold text-studio-primary uppercase whitespace-nowrap">العميل</th>
      <th className="px-3 sm:px-4 py-4 text-xs font-bold text-studio-primary uppercase whitespace-nowrap">التاريخ</th>
      <th className="px-3 sm:px-4 py-4 text-xs font-bold text-studio-primary uppercase whitespace-nowrap">الوقت</th>
      <th className="px-3 sm:px-4 py-4 text-xs font-bold text-studio-primary uppercase whitespace-nowrap">المساحة</th>
      <th className="px-3 sm:px-4 py-4 text-xs font-bold text-studio-primary uppercase whitespace-nowrap">الفئة</th>
      <th className="px-3 sm:px-4 py-4 text-xs font-bold text-studio-primary uppercase whitespace-nowrap">الحالة</th>
    </tr>
  );
}

const BookingsVirtuosoTableHead = forwardRef<HTMLTableSectionElement, { children?: ReactNode; style?: CSSProperties }>(
  ({ children, style }, ref) => (
    <thead ref={ref} style={style}>
      {children}
    </thead>
  )
);
BookingsVirtuosoTableHead.displayName = "BookingsVirtuosoTableHead";

const BookingsVirtuosoTableBody = forwardRef<HTMLTableSectionElement, { children?: ReactNode; className?: string; style?: CSSProperties }>(
  ({ children, className, style }, ref) => (
    <tbody ref={ref} className={className} style={style}>
      {children}
    </tbody>
  )
);
BookingsVirtuosoTableBody.displayName = "BookingsVirtuosoTableBody";

const BookingsVirtuosoScroller = forwardRef<HTMLDivElement, { children?: ReactNode; style?: CSSProperties }>(
  ({ children, style }, ref) => (
    <div
      ref={ref}
      style={{ ...style, scrollbarGutter: "stable both-edges" }}
      className="studio-scrollbar overflow-auto"
    >
      {children}
    </div>
  )
);
BookingsVirtuosoScroller.displayName = "BookingsVirtuosoScroller";

const bookingsTableComponents: TableComponents<Booking> = {
  Scroller: BookingsVirtuosoScroller,
  Table: ({ children, style }) => (
    <table style={style} className="w-full min-w-[760px] lg:min-w-[980px] text-right border-collapse">
      {children}
    </table>
  ),
  TableHead: BookingsVirtuosoTableHead,
  TableBody: BookingsVirtuosoTableBody,
  TableRow: ({ children, style, ...props }) => (
    <tr
      {...props}
      style={style}
      className="border-b border-studio-outline-variant/50 hover:bg-studio-surface-container-high/60 transition-colors cursor-pointer group"
    >
      {children}
    </tr>
  ),
  EmptyPlaceholder: () => (
    <tbody>
      <tr>
        <td colSpan={7} className="px-4 py-10 text-center text-studio-on-surface-variant">
          لا توجد حجوزات مطابقة لهذا الفلتر.
        </td>
      </tr>
    </tbody>
  ),
};

function BookingCustomerCell({ booking, onViewDetails }: { booking: Booking; onViewDetails: (id: string) => void }) {
  const confirmationMethodText = confirmationMethodLabel(booking.confirmation_method);

  return (
    <td onClick={() => onViewDetails(booking.id)} className="px-3 sm:px-4 py-4 min-w-[160px] sm:min-w-[180px] cursor-pointer">
      <div className="font-studio-body-md text-studio-body-md font-semibold text-studio-on-surface truncate">{booking.customer_name}</div>
      <a
        href={buildWaMeLink(booking.customer_phone)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-xs text-studio-primary hover:text-studio-tertiary"
        onClick={(event) => event.stopPropagation()}
      >
        <span className="material-symbols-outlined text-[14px]">forum</span>
        {booking.customer_phone}
      </a>
      <div className="mt-1 text-xs text-studio-on-surface-variant">التأكيد: {confirmationMethodText}</div>
    </td>
  );
}

function BookingStatusCell({ booking, onViewDetails }: { booking: Booking; onViewDetails: (id: string) => void }) {
  const statusConfig = getBookingStatusConfig(bookingStatusKey(booking));

  return (
    <td onClick={() => onViewDetails(booking.id)} className="px-3 sm:px-4 py-4 cursor-pointer">
      <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold whitespace-nowrap ${statusConfig.classes.bg} ${statusConfig.classes.text} ${statusConfig.classes.border}`}>
        {statusConfig.label}
      </span>
    </td>
  );
}

function BookingRowCells({
  booking,
  services,
  spaceNames,
  onViewDetails,
}: {
  booking: Booking;
  services: unknown[] | undefined;
  spaceNames: Map<string, string>;
  onViewDetails: (id: string) => void;
}) {
  return (
    <>
      <td onClick={() => onViewDetails(booking.id)} className="px-3 sm:px-4 py-4 font-mono text-xs font-bold text-studio-on-surface whitespace-nowrap cursor-pointer">{booking.booking_number}</td>
      <BookingCustomerCell booking={booking} onViewDetails={onViewDetails} />
      <td onClick={() => onViewDetails(booking.id)} className="px-3 sm:px-4 py-4 text-sm text-studio-on-surface-variant whitespace-nowrap cursor-pointer">{booking.booking_date}</td>
      <td onClick={() => onViewDetails(booking.id)} className="px-3 sm:px-4 py-4 text-sm text-studio-on-surface-variant whitespace-nowrap cursor-pointer" dir="rtl">
        {formatTimeRange(booking)}
      </td>
      <td onClick={() => onViewDetails(booking.id)} className="px-3 sm:px-4 py-4 text-sm text-studio-on-surface truncate max-w-[160px] sm:max-w-[180px] cursor-pointer">
        {spaceLabel({ ...(booking as BookingWithSpace), space_name_ar: spaceNames.get(booking.space_type) })}
      </td>
      <td onClick={() => onViewDetails(booking.id)} className="px-3 sm:px-4 py-4 text-sm text-studio-on-surface truncate max-w-[160px] sm:max-w-[180px] cursor-pointer">
        {serviceLabel(booking, services)}
      </td>
      <BookingStatusCell booking={booking} onViewDetails={onViewDetails} />
    </>
  );
}
function BookingSearch({ onViewDetails }: { onViewDetails: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const { bookings, invoices, isLoading, isFetching } = useSearchBookingsAndInvoices(query, query.trim().length > 0);
  const hasQuery = query.trim().length > 0;

  return (
    <div className="rounded-2xl border border-studio-outline-variant bg-studio-surface-container/70 p-4 space-y-3">
      <div className="relative flex-1">
        <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-studio-on-surface-variant text-[18px]">search</span>
        <Input value={query} onChange={(event) => setQuery(event.target.value)} className="h-11 rounded-xl bg-studio-surface-container-high pr-10 pl-10 text-studio-on-surface" placeholder="بحث برقم الحجز أو رقم الفاتورة..." />
        {query ? (
          <button type="button" onClick={() => setQuery("")} className="absolute left-3 top-1/2 -translate-y-1/2 text-studio-on-surface-variant hover:text-studio-on-surface" aria-label="مسح البحث">
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        ) : isFetching ? (
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-studio-primary animate-spin text-[18px]">progress_activity</span>
        ) : null}
      </div>

      {hasQuery && (
        <div className="rounded-xl border border-studio-outline-variant/60 bg-studio-surface-container-high/60 overflow-hidden">
          {isLoading ? (
            <div className="px-4 py-5 text-center text-studio-on-surface-variant">جار البحث...</div>
          ) : bookings.length + invoices.length === 0 ? (
            <div className="px-4 py-5 text-center text-studio-on-surface-variant">لا توجد نتائج مطابقة.</div>
          ) : (
            <div className="divide-y divide-studio-outline-variant/50">
              {bookings.map((booking) => (
                <button key={booking.id} type="button" onClick={() => onViewDetails(booking.id)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-right hover:bg-studio-surface-container-highest">
                  <span className="min-w-0">
                    <span className="block font-mono text-xs font-bold text-studio-primary">{booking.number}</span>
                    <span className="block truncate text-sm text-studio-on-surface">{booking.customerName} - {booking.spaceName}</span>
                  </span>
                  <span className="text-xs text-studio-on-surface-variant whitespace-nowrap">{booking.date}</span>
                </button>
              ))}
              {invoices.map((invoice) => (
                <Link key={invoice.id} href={`/invoices/${invoice.id}/preview`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 px-4 py-3 text-right hover:bg-studio-surface-container-highest">
                  <span className="min-w-0">
                    <span className="block font-mono text-xs font-bold text-studio-tertiary">{invoice.number}</span>
                    <span className="block truncate text-sm text-studio-on-surface">{invoice.customerName} - {invoice.amount}</span>
                  </span>
                  <span className="text-xs text-studio-on-surface-variant whitespace-nowrap">{invoice.date}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BookingsTable({ bookings, onViewDetails }: { bookings: Booking[]; onViewDetails: (id: string) => void }) {
  const [bookingStatusFilter, setBookingStatusFilter] = useState<string>(ALL_FILTER);
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>(ALL_FILTER);
  const [currentPage, setCurrentPage] = useState(1);
  const { services } = useService();
  const { spaces } = useSpace();
  const { data: paymentStatuses, isLoading: paymentStatusesLoading } = usePaymentStatuses();

  const bookingStatusOptions = useMemo<FilterOption[]>(
    () => [{ key: ALL_FILTER, label: "كل حالات الحجز" }, ...BOOKING_STATUS_FILTERS.map((statusKey) => ({ key: statusKey, label: getBookingStatusConfig(statusKey).label }))],
    []
  );

  const paymentStatusKeysById = useMemo(() => {
    const entries = (paymentStatuses ?? []).flatMap((status) => {
      const statusId = catalogText((status as Record<string, unknown>).id);
      const statusKey = catalogText((status as Record<string, unknown>).status_key) as InvoicePaymentStatusKey | null;
      return statusId && statusKey ? [[statusId, statusKey] as const] : [];
    });

    return new Map<string, InvoicePaymentStatusKey>(entries);
  }, [paymentStatuses]);

  const paymentStatusOptions = useMemo<FilterOption[]>(
    () => [{ key: ALL_FILTER, label: "كل حالات الدفع" }, ...PAYMENT_STATUS_FILTERS.map((statusKey) => ({ key: statusKey, label: getPaymentStatusConfig(statusKey).label }))],
    []
  );

  const filteredBookings = useMemo(
    () => bookings.filter((booking) => {
      const matchesBookingStatus = bookingStatusFilter === ALL_FILTER || bookingStatusKey(booking) === bookingStatusFilter;
      const matchesPaymentStatus = paymentStatusFilter === ALL_FILTER || paymentStatusKey(booking, paymentStatusKeysById) === paymentStatusFilter;
      return matchesBookingStatus && matchesPaymentStatus;
    }),
    [bookingStatusFilter, bookings, paymentStatusFilter, paymentStatusKeysById]
  );

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / PAGE_SIZE));

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

  const paginatedBookings = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredBookings.slice(startIndex, startIndex + PAGE_SIZE);
  }, [currentPage, filteredBookings]);

  const visibleStart = filteredBookings.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const visibleEnd = filteredBookings.length === 0 ? 0 : Math.min(currentPage * PAGE_SIZE, filteredBookings.length);

  const spaceNames = useMemo(
    () => new Map((spaces ?? []).flatMap((space) => [[space.id, space.space_name_ar], [space.space_key, space.space_name_ar]])),
    [spaces]
  );

  return (
    <div className="rounded-2xl border border-studio-outline-variant bg-studio-surface-container/70 overflow-hidden shadow-sm">
      <div className="border-b border-studio-outline-variant/50 px-4 sm:px-6 py-4 space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface font-semibold">الحجوزات النشطة</h2>
          </div>
          <div className="text-sm text-studio-on-surface-variant">
            {paymentStatusesLoading ? "جار تحميل حالات الدفع..." : `إجمالي النتائج: ${filteredBookings.length}`}
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-2">
            <p className="text-xs font-bold text-studio-on-surface-variant">حالة الحجز</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {bookingStatusOptions.map((option) => {
                const isActive = option.key === bookingStatusFilter;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => {
                      setBookingStatusFilter(option.key);
                      setCurrentPage(1);
                    }}
                    className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${isActive ? "border-studio-primary bg-studio-primary text-studio-on-primary" : "border-studio-outline-variant bg-studio-surface-container-high text-studio-on-surface hover:border-studio-primary/40 hover:text-studio-primary"}`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-studio-on-surface-variant">حالة الدفع</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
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
                    className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${isActive ? "border-studio-primary bg-studio-primary text-studio-on-primary" : "border-studio-outline-variant bg-studio-surface-container-high text-studio-on-surface hover:border-studio-primary/40 hover:text-studio-primary"}`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <TableVirtuoso
        data={paginatedBookings}
        components={bookingsTableComponents}
        computeItemKey={(_, booking) => booking.id}
        defaultItemHeight={72}
        fixedHeaderContent={bookingTableHeaderContent}
        itemContent={(_, booking) => (
          <BookingRowCells booking={booking} services={services} spaceNames={spaceNames} onViewDetails={onViewDetails} />
        )}
        increaseViewportBy={{ top: 180, bottom: 240 }}
        overscan={{ main: 240, reverse: 120 }}
        style={{ height: "min(70vh, 760px)", minHeight: 360 }}
      />

      <div className="px-4 sm:px-6 py-4 bg-studio-surface-container-highest/30 flex flex-col gap-3 border-t border-studio-outline-variant md:flex-row md:items-center md:justify-between">
        <span className="text-studio-label-md text-studio-on-surface-variant">
          عرض {visibleStart}-{visibleEnd} من {filteredBookings.length} حجز
        </span>

        <div className="flex items-center gap-2 self-end md:self-auto">
          <button
            type="button"
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            disabled={currentPage === 1}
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
            disabled={currentPage >= totalPages}
            className="inline-flex items-center gap-1 rounded-xl border border-studio-outline-variant bg-studio-surface-container px-3 py-2 text-sm text-studio-on-surface transition-colors hover:border-studio-primary/50 hover:text-studio-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            التالي
            <span className="material-symbols-outlined text-[18px]">chevron_left</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BookingsPage() {
  const { canManageStudio } = useCurrentProfile();
  const [detailId, setDetailId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { bookings } = useBooking();

  return (
    <div className="p-studio_container_padding space-y-studio_stack_lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-studio_stack_sm border-b border-studio-outline-variant/40">
        <div>
          <h1 className="font-studio-headline-md text-studio-headline-md text-studio-on-surface font-bold">الحجوزات</h1>
        </div>
        {canManageStudio && <Link href="/studio/booking">
          <Button className="bg-studio-primary text-studio-on-primary px-5 py-2.5 rounded-xl font-studio-body-md text-studio-body-md font-bold hover:bg-studio-primary-fixed transition-colors shadow-[0_4px_16px_rgba(105,215,218,0.2)] flex items-center gap-2 self-start sm:self-auto h-auto">
            <span className="material-symbols-outlined text-[20px]">add_box</span>
            إضافة حجز يدوي
          </Button>
        </Link>}
      </div>

      <BookingsStats />
      <BookingSearch onViewDetails={(id) => setDetailId(id)} />
      <BookingsTable bookings={bookings} onViewDetails={(id) => setDetailId(id)} />

      <BookingDetailModal
        bookingId={detailId}
        onClose={() => {
          queryClient.invalidateQueries({ queryKey: ["studio-admin", "bookings"] });
          queryClient.invalidateQueries({ queryKey: ["studio-admin", "booking-detail", detailId] });
          setDetailId(null);
        }}
      />
    </div>
  );
}
