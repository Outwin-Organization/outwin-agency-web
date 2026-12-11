"use client";

import { useMemo, useState, useEffect } from "react";
import { Link } from "@/i18n/routing";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Booking } from "@/lib/schemas/booking.schema";
import { confirmationMethodLabel } from "@/lib/booking/confirmation-method";
import { getBookingStatusConfig, type BookingStatusKey } from "@/lib/studio-admin/booking-status";

const PAGE_SIZE = 10;
const RECENT_LIMIT = 50;

interface RecentBookingsTableProps {
  bookings: Booking[];
  onViewDetails: (id: string) => void;
}

export function RecentBookingsTable({ bookings, onViewDetails }: RecentBookingsTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const recentBookings = useMemo(() => bookings.slice(0, RECENT_LIMIT), [bookings]);
  const totalPages = Math.max(1, Math.ceil(recentBookings.length / PAGE_SIZE));

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

  const paginatedBookings = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return recentBookings.slice(startIndex, startIndex + PAGE_SIZE);
  }, [currentPage, recentBookings]);

  const visibleStart = recentBookings.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const visibleEnd =
    recentBookings.length === 0
      ? 0
      : Math.min(currentPage * PAGE_SIZE, recentBookings.length);

  return (
    <Card className="bg-studio-surface-container rounded-2xl border border-studio-outline-variant overflow-hidden shadow-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-6 py-4 border-b border-studio-outline-variant/50">
        <div>
          <h2 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface font-semibold">
            أحدث الحجوزات
          </h2>
          <p className="text-xs text-studio-on-surface-variant mt-0.5">
            عرض أحدث 50 حجزاً نشطاً — انقر على أي حجز لعرض التفاصيل وتعديلها
          </p>
        </div>
        <Link
          href="/bookings"
          className="inline-flex items-center gap-1.5 rounded-xl border border-studio-outline-variant bg-studio-surface-container-high hover:border-studio-primary/50 text-studio-primary hover:text-studio-primary-fixed px-4 py-2 text-sm font-semibold transition-all shadow-sm"
        >
          <span className="material-symbols-outlined text-[18px]">calendar_month</span>
          <span>عرض جميع الحجوزات</span>
        </Link>
      </div>

      <div className="overflow-x-auto">
        <Table className="w-full text-right border-0">
          <TableHeader className="bg-studio-surface-container-low">
            <TableRow className="border-b border-studio-outline-variant/40 hover:bg-transparent">
              <TableHead className="px-6 py-3 font-studio-label-md text-studio-label-md text-studio-on-surface-variant font-medium text-right">رقم الحجز</TableHead>
              <TableHead className="px-6 py-3 font-studio-label-md text-studio-label-md text-studio-on-surface-variant font-medium text-right">اسم العميل</TableHead>
              <TableHead className="px-6 py-3 font-studio-label-md text-studio-label-md text-studio-on-surface-variant font-medium hidden md:table-cell text-right">تاريخ الحجز</TableHead>
              <TableHead className="px-6 py-3 font-studio-label-md text-studio-label-md text-studio-on-surface-variant font-medium hidden lg:table-cell text-right">نوع الخدمة</TableHead>
              <TableHead className="px-6 py-3 font-studio-label-md text-studio-label-md text-studio-on-surface-variant font-medium text-right">الحالة</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedBookings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="px-6 py-10 text-center text-studio-on-surface-variant">
                  لا توجد حجوزات حديثة بعد.
                </TableCell>
              </TableRow>
            ) : (
              paginatedBookings.map((row) => {
                const statusKey = (row.booking_statuses?.status_key ?? "pending") as BookingStatusKey;
                const statusConfig = getBookingStatusConfig(statusKey);
                const confirmationMethodText = confirmationMethodLabel(row.confirmation_method);

                return (
                  <TableRow
                    key={row.id}
                    onClick={() => onViewDetails(row.id)}
                    className="hover:bg-studio-surface-container-high/60 transition-colors border-b border-studio-outline-variant/30 cursor-pointer group"
                  >
                    <TableCell className="px-6 py-3.5 font-mono font-bold text-xs text-studio-on-surface">
                      {row.booking_number}
                    </TableCell>
                    <TableCell className="px-6 py-3.5">
                      <div className="font-studio-body-md text-studio-body-md text-studio-on-surface font-medium">
                        {row.customer_name}
                      </div>
                      <div className="mt-1 font-studio-label-md text-studio-label-md text-studio-on-surface-variant">
                        التأكيد: {confirmationMethodText}
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-3.5 font-studio-body-md text-studio-body-md text-studio-on-surface-variant hidden md:table-cell">
                      {row.booking_date}
                    </TableCell>
                    <TableCell className="px-6 py-3.5 font-studio-body-md text-studio-body-md text-studio-on-surface hidden lg:table-cell">
                      {row.service_name || row.service_type || "-"}
                    </TableCell>
                    <TableCell className="px-6 py-3.5">
                      <Badge
                        variant="outline"
                        className={`inline-flex items-center px-2.5 py-1 rounded-full font-studio-label-md text-studio-label-md border ${statusConfig.classes.bg} ${statusConfig.classes.text} ${statusConfig.classes.border}`}
                      >
                        {statusConfig.label}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Footer */}
      <div className="px-6 py-4 bg-studio-surface-container-highest/30 flex flex-col gap-3 border-t border-studio-outline-variant md:flex-row md:items-center md:justify-between">
        <span className="text-studio-label-md text-studio-on-surface-variant">
          عرض {visibleStart}-{visibleEnd} من أصل {recentBookings.length} حجز حديث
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
    </Card>
  );
}
