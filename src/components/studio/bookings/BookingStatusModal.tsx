"use client";

import { useEffect, useState } from "react";
import { useCurrentProfile } from "@/features/auth/hooks/useCurrentProfile";
import { PAYMENT_STATUS_CONFIG } from "@/lib/studio-admin/payment-status";
import { BOOKING_STATUS_CONFIG } from "@/lib/studio-admin/booking-status";
import { useBookingStatus } from "@/features/studio-admin/hooks/useBookingStatus";
import {
  getPaymentStatusForBookingTransition,
  type BookingWorkflowStatusKey,
} from "@/lib/studio-admin/booking-workflow";

interface BookingStatusModalProps {
  open: boolean;
  onClose: () => void;
  bookingId: string;
  defaultStatus?: BookingWorkflowStatusKey;
}

const BOOKING_STATUS_ORDER: BookingWorkflowStatusKey[] = [
  "pending",
  "under_review",
  "confirmed",
  "completed",
  "cancelled",
  "expired",
];

export function BookingStatusModal({ open, onClose, bookingId, defaultStatus }: BookingStatusModalProps) {
  const { canManageStudio } = useCurrentProfile();
  const { detail, updateStatus, isLoading } = useBookingStatus(open ? bookingId : null);
  const [status, setStatus] = useState<BookingWorkflowStatusKey>(defaultStatus ?? "pending");
  const [cancelReason, setCancelReason] = useState("");

  useEffect(() => {
    if (detail) setStatus(defaultStatus ?? detail.status);
  }, [detail, defaultStatus]);

  useEffect(() => {
    if (status !== "cancelled") setCancelReason("");
  }, [status]);

  useEffect(() => {
    if (!open) setCancelReason("");
  }, [open]);

  if (!open || !canManageStudio) return null;

  const derivedPaymentStatus = getPaymentStatusForBookingTransition(status, detail?.paymentStatus);
  const derivedPaymentConfig = PAYMENT_STATUS_CONFIG[derivedPaymentStatus];

  const handleSave = () => {
    if (status === "cancelled" && !cancelReason.trim()) return;
    updateStatus(
      {
        status,
        ...(status === "cancelled" ? { reason: cancelReason.trim() } : {}),
      },
      { onSuccess: onClose }
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-studio-surface/80 backdrop-blur-md p-4">
      <div className="bg-studio-surface-container border border-studio-outline-variant shadow-lg rounded-lg w-full max-w-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-studio-outline-variant">
          <h2 className="font-studio-headline-md text-studio-headline-md text-studio-primary">تحديث سير عمل الحجز</h2>
          <button className="text-studio-on-surface-variant hover:text-studio-error transition-colors" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto max-h-[80vh]">
          <div className="space-y-2">
            <label htmlFor="booking-status-select" className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant">
              حالة سير العمل
            </label>
            <div className="relative">
              <select
                id="booking-status-select"
                value={status}
                onChange={(event) => setStatus(event.target.value as BookingWorkflowStatusKey)}
                className="w-full bg-studio-surface-container-high border border-studio-outline-variant rounded-lg px-4 py-2.5 text-studio-on-surface appearance-none focus:outline-none focus:border-studio-primary"
              >
                {BOOKING_STATUS_ORDER.map((key) => (
                  <option key={key} value={key}>
                    {BOOKING_STATUS_CONFIG[key].label}
                  </option>
                ))}
              </select>
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-studio-on-surface-variant">
                expand_more
              </span>
            </div>
          </div>

          <div className={`rounded-xl border p-4 ${derivedPaymentConfig.classes.border} ${derivedPaymentConfig.classes.bg}`}>
            <p className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant mb-2">حالة الدفع المشتقة</p>
            <div className={`inline-flex items-center gap-2 font-studio-title-lg text-studio-title-lg ${derivedPaymentConfig.classes.text}`}>
              <span className="material-symbols-outlined text-[20px]">{derivedPaymentConfig.icon}</span>
              {derivedPaymentConfig.label}
            </div>
          </div>

          {status === "cancelled" && (
            <div className="bg-studio-error/5 border border-studio-error/20 rounded-lg p-4 space-y-2">
              <label htmlFor="cancel-reason" className="font-studio-label-md text-studio-label-md text-studio-error">
                سبب الإلغاء
              </label>
              <textarea
                id="cancel-reason"
                value={cancelReason}
                onChange={(event) => setCancelReason(event.target.value)}
                rows={2}
                required
                className="w-full bg-studio-surface-container-high border border-studio-outline-variant rounded-lg px-3 py-2 text-studio-on-surface focus:outline-none focus:border-studio-primary"
              />
            </div>
          )}
        </div>

        <div className="p-6 border-t border-studio-outline-variant bg-studio-surface-container-low flex justify-end">
          <button
            onClick={handleSave}
            disabled={isLoading || (status === "cancelled" && !cancelReason.trim())}
            className="bg-studio-primary hover:bg-studio-primary-fixed text-studio-on-primary px-8 py-2.5 rounded-lg font-studio-title-lg text-studio-title-lg font-bold transition-colors shadow-lg shadow-studio-primary/20 disabled:opacity-50"
          >
            حفظ سير العمل
          </button>
        </div>
      </div>
    </div>
  );
}
