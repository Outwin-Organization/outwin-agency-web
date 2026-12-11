'use client'
import { Card } from "@/components/ui/card";
import useBooking from "@/features/studio-admin/hooks/use-booking";
import { computeBookingDashboardStats } from "@/lib/studio-admin/booking-stats";

export function BookingsStats() {
  const { bookings } = useBooking()
  const { todayCount, weekCount, monthHours } = computeBookingDashboardStats(bookings);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-studio_gutter">
      <Card className="bg-studio-surface-container rounded-xl border border-studio-outline-variant border-r-4 border-r-studio-primary p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-studio-primary/10 text-studio-primary flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined">event</span>
        </div>
        <div>
          <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant">حجوزات اليوم</p>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="font-studio-headline-lg text-studio-headline-lg text-studio-on-surface font-bold">{todayCount}</span>
          </div>
        </div>
      </Card>

      <Card className="bg-studio-surface-container rounded-xl border border-studio-outline-variant border-r-4 border-r-studio-tertiary p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-studio-tertiary/10 text-studio-tertiary flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined">groups</span>
        </div>
        <div>
          <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant">حجوزات الأسبوع</p>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="font-studio-headline-lg text-studio-headline-lg text-studio-on-surface font-bold">{weekCount}</span>
          </div>
        </div>
      </Card>

      <Card className="bg-studio-surface-container rounded-xl border border-studio-outline-variant border-r-4 border-r-studio-secondary p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-studio-secondary/10 text-studio-secondary flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined">schedule</span>
        </div>
        <div>
          <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant">الساعات المحجوزة</p>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="font-studio-headline-lg text-studio-headline-lg text-studio-on-surface font-bold">{monthHours}</span>
            <span className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant">ساعة هذا الشهر</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
