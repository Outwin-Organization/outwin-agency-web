"use client";

import { useEffect } from "react";
import { useCurrentProfile } from "@/features/auth/hooks/useCurrentProfile";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BookingFormSchema,
  type BookingFormValues,
} from "@/lib/schemas/inputs/booking-form-inputs.schema";
import useBooking from "../hooks/use-booking";
import useSlotAvailability from "../hooks/use-slot-availability";
import useSetups from "../hooks/useSetups";
import useSpace from "../hooks/use-space";
import useService from "../hooks/use-service";
import { getEarliestBookableDate } from "@/lib/availability";
import { CustomerDetailsSection, SessionDetailsSection, SlotsSection } from "./booking/booking-form-sections";



export function AddBookingModal({
  onClose,
  bookingId,
  initialData
}: {
  onClose: () => void;
  bookingId?: string;
  initialData?: Partial<BookingFormValues>;
}) {

  const { canManageStudio } = useCurrentProfile();
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(BookingFormSchema),
    defaultValues: initialData || {
      setup: "",
      attendees: 1,
      duration: 2,
      is_manual: true,
    },
  });

  const { addBooking, updateBooking, isLoading } = useBooking();

  const { spaces } = useSpace();
  const { services } = useService();

  const selectedSpaceId = watch("space");
  const { setups } = useSetups();

  const selectedDate = watch("date");

  const minDate = getEarliestBookableDate();


  const { slots: generatedSlots, isLoading: slotsLoading, error: slotsError } = useSlotAvailability(
    selectedSpaceId,
    selectedDate,
  );

  const onSubmit: SubmitHandler<BookingFormValues> = (data) => {
    if (bookingId) {
      updateBooking({ id: bookingId, updates: data }, {
        onSuccess: () => onClose(),
      });
    } else {
      addBooking(data, {
        onSuccess: () => onClose(),
      });
    }
  };

  useEffect(() => {

    setValue("timeStart", "", {
      shouldValidate: true,
      shouldDirty: true,
    });
    setValue("timeEnd", "", {
      shouldValidate: true,
      shouldDirty: true,
    });
  }, [selectedSpaceId, selectedDate, setValue]);

  if (!canManageStudio) return null;
  return (

    <div
      role="button"
      tabIndex={0}
      aria-label="إغلاق"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-studio-background/80 backdrop-blur-md"
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] bg-studio-surface-container/90 backdrop-blur-md border border-studio-primary-fixed/10 rounded-xl shadow-2xl overflow-hidden flex flex-col relative"
      >
        {/* Header */}
        <header className="px-studio_gutter py-6 border-b border-studio-outline-variant/30 flex items-center justify-between sticky top-0 bg-studio-surface-container/90 backdrop-blur-md z-10">
          <div className="flex items-center gap-4">
            <div className="bg-studio-primary/10 p-3 rounded-lg border border-studio-primary/20">
              <span className="material-symbols-outlined text-studio-primary text-3xl">add_box</span>
            </div>
            <div>
              <h1 className="font-studio-headline-lg text-studio-headline-lg text-studio-on-surface m-0">
                {bookingId ? "تعديل الحجز" : "إضافة حجز يدوي"}
              </h1>
              <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant m-0 mt-1">
                {bookingId ? "تعديل الحجز" : "إضافة حجز يدوي"}
              </p>
            </div>

          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="text-studio-on-surface-variant hover:text-studio-on-surface transition-colors p-2 rounded-full hover:bg-studio-surface-variant/50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </header>

        {/* Form Body */}
        <form className="p-studio_gutter overflow-y-auto studio-scrollbar space-y-10" onSubmit={handleSubmit(onSubmit)}>

          <SessionDetailsSection
            register={register}
            errors={errors}
            spaces={spaces}
            services={services}
            setups={setups}
            minDate={minDate}
          />

          <SlotsSection
            control={control}
            errors={errors}
            generatedSlots={generatedSlots}
            selectedSpaceId={selectedSpaceId}
            selectedDate={selectedDate}
            isLoading={slotsLoading}
            isError={Boolean(slotsError)}
            setValue={setValue}
          />

          <CustomerDetailsSection
            register={register}
            errors={errors}
          />

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 sm:flex-none px-8 py-3 rounded-lg bg-studio-primary text-studio-on-primary font-studio-label-md text-studio-label-md font-bold hover:bg-studio-primary-fixed transition-colors shadow-lg shadow-studio-primary/20 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined">{isLoading ? "hourglass_empty" : "save"}</span>
            {isLoading ? "جار الحفظ..." : "حفظ الحجز"}
          </button>

        </form>

        {/* Footer */}
        <footer className="p-studio_gutter border-t border-studio-outline-variant/30 bg-studio-surface-container/80 backdrop-blur-md mt-auto sticky bottom-0 z-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-studio-outline">info</span>
            يمكنك إرسال تأكيد الحجز للعميل عبر واتساب يدوياً من صفحة تفاصيل الحجز بعد إنشائه.
          </div>
          <div className="flex gap-4 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 sm:flex-none px-6 py-3 rounded-lg border border-studio-outline-variant text-studio-on-surface font-studio-label-md text-studio-label-md hover:bg-studio-surface-variant transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              إلغاء
            </button>
          </div>
        </footer>

      </div>
    </div>
  );
}
