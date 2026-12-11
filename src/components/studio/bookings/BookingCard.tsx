"use client";

import { Link } from "@/i18n/routing";
import { buildWaMeLink } from "@/lib/studio-admin/whatsapp";
import { confirmationMethodLabel } from "@/lib/booking/confirmation-method";
import { getBookingStatusConfig, type BookingStatusKey } from "@/lib/studio-admin/booking-status";
import type { Booking } from "@/lib/schemas/booking.schema";
import useSpace from "@/features/studio-admin/hooks/use-space";
import { formatSlotRange12h } from "@/lib/booking/formatters/format-time";

export interface BookingCardData {
  id: string;
  customerName: string;
  customerType: "individual" | "company" | "vip";
  phone: string;
  spaceName: string;
  service: string;
  date: string;
  time: string;
  status: BookingStatusKey;
  isNew: boolean;
}

export const CUSTOMER_TYPE_META: Record<
  BookingCardData["customerType"],
  { label: string; cls: string; avatarCls: string }
> = {
  individual: {
    label: "فرد",
    cls: "bg-studio-secondary/10 text-studio-secondary border-studio-secondary/20",
    avatarCls: "bg-studio-secondary/10 text-studio-secondary",
  },
  company: {
    label: "شركة",
    cls: "bg-studio-primary/10 text-studio-primary border-studio-primary/20",
    avatarCls: "bg-studio-primary/10 text-studio-primary",
  },
  vip: {
    label: "عميل VIP",
    cls: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    avatarCls: "bg-amber-500/10 text-amber-400",
  },
};

function getInitials(name: string): string {
  return name.trim().slice(0, 2) || "-";
}

interface BookingCardProps {
  booking: Booking;
  onViewDetails: (id: string) => void;
}

export function BookingCard({ booking, onViewDetails }: BookingCardProps) {
  const typeMeta = CUSTOMER_TYPE_META[booking.customer_type] ?? CUSTOMER_TYPE_META.individual;
  const confirmationMethodText = confirmationMethodLabel(booking.confirmation_method);

  const statusConfig = getBookingStatusConfig(booking.booking_statuses.status_key as BookingStatusKey);
  const { space } = useSpace(booking.space_type)


  const isNew =
    Date.now() - new Date(booking.created_at).getTime() <
    48 * 60 * 60 * 1000;


  return (
    <div
      className={`group relative ...
  ${isNew
          ? "border-studio-primary/60 shadow-[0_0_0_1px_rgba(105,215,218,0.25)]"
          : "border-studio-outline-variant hover:border-studio-primary/40"
        }
`}
    >
      {/* Left accent bar */}
      <div className="absolute right-0 top-4 bottom-4 w-0.5 rounded-full bg-studio-primary/0 group-hover:bg-studio-primary/60 transition-all" />

      <div className="p-5">

        {/* Top row: ID + status badge */}
        <div className="flex items-start justify-between gap-3 mb-4">

          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant bg-studio-surface-container-high px-2 py-0.5 rounded border border-studio-outline-variant/60">
              {booking.booking_number}
            </span>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusConfig.classes.bg} ${statusConfig.classes.text} ${statusConfig.classes.border}`}
            >
              {statusConfig.label}
            </span>
          </div>
        </div>

        {/* Customer info */}
        <div className="flex items-center gap-3 mb-4">

          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${typeMeta.avatarCls}`}
          >
            {getInitials(booking.customer_name)}
          </div>

          <div className="min-w-0">
            <p className="font-studio-title-lg text-studio-title-lg text-studio-on-surface font-semibold truncate">
              {booking.customer_name}
            </p>
            <a
              href={buildWaMeLink(booking.customer_phone)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-studio-label-md text-studio-label-md text-studio-primary hover:text-studio-tertiary flex items-center gap-1 transition-colors mt-0.5"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="material-symbols-outlined text-[14px]">forum</span>
              {booking.customer_phone}
            </a>
            <p className="mt-1 font-studio-label-md text-studio-label-md text-studio-on-surface-variant">
              التأكيد: {confirmationMethodText}
            </p>
          </div>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {/* Space */}

          <div className="flex items-center gap-2 bg-studio-surface-container-low rounded-lg px-3 py-2 border border-studio-outline-variant/50">
            <span className="material-symbols-outlined text-studio-tertiary text-[16px] shrink-0">
              meeting_room
            </span>
            <span className="font-studio-label-md text-studio-label-md text-studio-on-surface truncate">
              {booking.space_name || space?.space_name_ar}
            </span>
          </div>

          {/* Service */}
          <div className="flex items-center gap-2 bg-studio-surface-container-low rounded-lg px-3 py-2 border border-studio-outline-variant/50">
            <span className="material-symbols-outlined text-studio-secondary text-[16px] shrink-0">
              auto_awesome
            </span>
            <span className="font-studio-label-md text-studio-label-md text-studio-on-surface truncate">
              {booking.service_name || booking.service_type}
            </span>
          </div>
          {/* Date */}
          <div className="flex items-center gap-2 bg-studio-surface-container-low rounded-lg px-3 py-2 border border-studio-outline-variant/50">
            <span className="material-symbols-outlined text-studio-on-surface-variant text-[16px] shrink-0">
              event
            </span>
            <span className="font-studio-label-md text-studio-label-md text-studio-on-surface truncate">
              {booking.booking_date}
            </span>
          </div>
          {/* Time */}
          <div className="flex items-center gap-2 bg-studio-surface-container-low rounded-lg px-3 py-2 border border-studio-outline-variant/50">
            <span className="material-symbols-outlined text-studio-on-surface-variant text-[16px] shrink-0">
              schedule
            </span>
            <span dir="rtl" className="font-studio-label-md text-studio-label-md text-studio-on-surface truncate">
              {formatSlotRange12h(booking.time_slot_start, booking.time_slot_end)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => onViewDetails(booking.id)}
            className="flex-1 flex items-center justify-center gap-2 bg-studio-primary/10 hover:bg-studio-primary text-studio-primary hover:text-studio-on-primary border border-studio-primary/20 hover:border-studio-primary rounded-lg px-4 py-2 font-studio-label-md text-studio-label-md font-semibold transition-all"
          >
            <span className="material-symbols-outlined text-[16px]">open_in_full</span>
            عرض التفاصيل
          </button>
          <Link
            href="/bookings"
            className="flex items-center justify-center gap-2 bg-studio-surface-container-high hover:bg-studio-surface-container-highest border border-studio-outline-variant rounded-lg px-3 py-2 text-studio-on-surface-variant hover:text-studio-on-surface transition-all"
            title="العودة إلى جدول الحجوزات"
          >
            <span className="material-symbols-outlined text-[16px]">open_in_new</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
