"use client";

import { useState } from "react";
import { StatsGrid } from "@/components/studio/dashboard/StatsGrid";
import { RecentBookingsTable } from "@/components/studio/dashboard/RecentBookingsTable";
import { BookingDetailModal } from "@/components/studio/bookings/BookingDetailModal";
import useBooking from "@/features/studio-admin/hooks/use-booking";
import { computeBookingDashboardStats } from "@/lib/studio-admin/booking-stats";

const today = new Date().toLocaleDateString("ar-SA", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
});

export default function DashboardPage() {
  const { bookings } = useBooking();
  const { todayCount, weekCount, monthHours } = computeBookingDashboardStats(bookings);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);

  const stats = [
    {
      label: "حجوزات اليوم",
      value: String(todayCount),
      icon: "event",
      trend: "اليوم",
      trendUp: null,
      accentClass: "border-r-studio-primary",
      iconBg: "bg-studio-primary/10 text-studio-primary",
      trendClass: "text-studio-on-surface-variant",
    },
    {
      label: "حجوزات هذا الأسبوع",
      value: String(weekCount),
      icon: "group",
      trend: "هذا الأسبوع",
      trendUp: null,
      accentClass: "border-r-studio-secondary",
      iconBg: "bg-studio-secondary/10 text-studio-secondary",
      trendClass: "text-studio-on-surface-variant",
    },
    {
      label: "إجمالي الساعات المحجوزة هذا الشهر",
      value: String(monthHours),
      unit: "ساعة",
      icon: "schedule",
      trend: "هذا الشهر",
      trendUp: null,
      accentClass: "border-r-studio-tertiary",
      iconBg: "bg-studio-tertiary/10 text-studio-tertiary",
      trendClass: "text-studio-on-surface-variant",
    },
  ];

  return (
    <div className="sm:p-studio_container_padding px-2 py-studio_container_padding space-y-studio_stack_lg">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-studio_stack_sm border-b border-studio-outline-variant/40">
        <div>
          <h1 className="font-studio-headline-md text-studio-headline-md text-studio-on-surface font-bold">
            نظرة عامة
          </h1>
          <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant mt-0.5">
            {today}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <StatsGrid stats={stats} />

      {/* Recent Bookings Table (10 per page, up to 50, row clickable to open modal) */}
      <RecentBookingsTable
        bookings={bookings}
        onViewDetails={(id) => setSelectedBookingId(id)}
      />

      {/* Booking Detail Modal */}
      {selectedBookingId && (
        <BookingDetailModal
          bookingId={selectedBookingId}
          onClose={() => setSelectedBookingId(null)}
        />
      )}
    </div>
  );
}
