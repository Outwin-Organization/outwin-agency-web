import type { UseFormRegister, FieldErrors, Control, UseFormSetValue } from "react-hook-form";
import { Controller } from "react-hook-form";
import type { BookingFormValues } from "@/lib/schemas/inputs/booking-form-inputs.schema";
import type { AvailabilitySlot } from "@/lib/availability";

interface SpaceOption {
    id: string;
    space_name_ar: string;
}

interface ServiceOption {
    id: string;
    service_name_ar: string;
}

interface SetupOption {
    id: string;
    setup_name_ar: string;
}

interface SessionDetailsProps {
    register: UseFormRegister<BookingFormValues>;
    errors: FieldErrors<BookingFormValues>;
    spaces?: SpaceOption[];
    services?: ServiceOption[];
    setups?: SetupOption[];
    minDate: string;
}

export function SessionDetailsSection({ register, errors, spaces, services, setups, minDate }: SessionDetailsProps) {
    return (
        <section>
            <h2 className="font-studio-title-lg text-studio-title-lg text-studio-primary flex items-center gap-2 pb-2 mb-6 relative after:absolute after:bottom-0 after:right-0 after:w-10 after:h-0.5 after:bg-studio-primary after:rounded-full">
                <span className="material-symbols-outlined">meeting_room</span>
                تفاصيل الجلسة
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Ø§Ù„Ù…Ø³Ø§Ø­Ø© */}
                <div className="flex flex-col gap-2">
                    <label className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant" htmlFor="space">المساحة</label>
                    <select
                        id="space"
                        {...register("space")}
                        className="bg-studio-surface-container-highest border border-studio-outline-variant text-studio-on-surface rounded-lg px-4 py-3 font-studio-body-md text-studio-body-md appearance-none w-full"
                    >
                        <option disabled value="">اختر المساحة...</option>
                        {spaces?.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.space_name_ar}
                            </option>
                        ))}
                    </select>
                    {errors.space && (
                        <span className="text-studio-error font-studio-label-md text-studio-label-md">{errors.space.message}</span>
                    )}
                </div>

                {/* Ø§Ù„Ø®Ø¯Ù…Ø© */}
                <div className="flex flex-col gap-2">
                    <label className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant" htmlFor="service">الخدمة</label>
                    <select
                        id="service"
                        {...register("service")}
                        className="bg-studio-surface-container-highest border border-studio-outline-variant text-studio-on-surface rounded-lg px-4 py-3 font-studio-body-md text-studio-body-md appearance-none w-full"
                    >
                        <option disabled value="">اختر الخدمة...</option>
                        {services?.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.service_name_ar}
                            </option>
                        ))}
                    </select>
                    {errors.service && (
                        <span className="text-studio-error font-studio-label-md text-studio-label-md">{errors.service.message}</span>
                    )}
                </div>

                {/* Ø³ÙŠØª Ø£Ø¨ */}
                <div className="flex flex-col gap-2">
                    <label className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant" htmlFor="setup">نوع التجهيز</label>
                    <select
                        id="setup"
                        {...register("setup")}
                        className="bg-studio-surface-container-highest border border-studio-outline-variant text-studio-on-surface rounded-lg px-4 py-3 font-studio-body-md text-studio-body-md appearance-none w-full"
                    >
                        {setups?.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.setup_name_ar}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Ø¹Ø¯Ø¯ Ø§Ù„Ø£ÙØ±Ø§Ø¯ - ØªÙ… Ø¥Ø²Ø§Ù„Ø© defaultValue ØªÙ„Ø§ÙÙŠØ§Ù‹ Ù„Ù„Ù…Ø´Ø§ÙƒÙ„ */}
                <div className="flex flex-col gap-2">
                    <label className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant" htmlFor="attendees">عدد الحضور التقريبي</label>
                    <input
                        id="attendees"
                        type="number"
                        min={1}
                        max={50}
                        {...register("attendees", { valueAsNumber: true })}
                        className="bg-studio-surface-container-highest border border-studio-outline-variant text-studio-on-surface rounded-lg px-4 py-3 font-studio-body-md text-studio-body-md w-full"
                    />
                </div>

                {/* Ø§Ù„ØªØ§Ø±ÙŠØ® */}
                <div className="flex flex-col gap-2">
                    <label className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant" htmlFor="date">التاريخ</label>
                    <input
                        id="date"
                        type="date"
                        min={minDate}
                        {...register("date")}
                        className="bg-studio-surface-container-highest border border-studio-outline-variant text-studio-on-surface rounded-lg px-4 py-3 font-studio-body-md text-studio-body-md w-full"
                    />
                    {errors.date && (
                        <span className="text-studio-error font-studio-label-md text-studio-label-md">{errors.date.message}</span>
                    )}
                </div>
            </div>
        </section>
    );
}

interface SlotsProps {
    control: Control<BookingFormValues>;
    errors: FieldErrors<BookingFormValues>;
    generatedSlots: AvailabilitySlot[];
    selectedSpaceId?: string;
    selectedDate?: string;
    isLoading?: boolean;
    isError?: boolean;
    setValue: UseFormSetValue<BookingFormValues>;
}

const SLOT_STATE_LABEL: Record<AvailabilitySlot["state"], string> = {
    available: "",
    reserved: "محجوز",
    blocked: "محظور",
};

export function SlotsSection({
    control,
    errors,
    generatedSlots,
    selectedSpaceId,
    selectedDate,
    isLoading,
    isError,
    setValue,
}: SlotsProps) {


    return (
        <section>
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h2 className="font-studio-title-lg text-studio-primary flex items-center gap-2">
                        <span className="material-symbols-outlined">schedule</span>
                        المواعيد المتاحة
                    </h2>

                    <p className="mt-1 text-sm text-studio-on-surface-variant">
                        اختر الموعد المناسب للجلسة.
                    </p>
                </div>

                {!!generatedSlots.length && (
                    <span className="rounded-full bg-studio-primary/10 px-3 py-1 text-sm text-studio-primary">
                        {generatedSlots.length} موعد
                    </span>
                )}
            </div>

            <Controller
                control={control}
                name="timeStart"
                render={({ field }) => {
                    if (!selectedSpaceId || !selectedDate) {
                        return (
                            <div className="rounded-2xl border border-dashed border-studio-outline-variant bg-studio-surface-container-highest py-12 text-center">
                                <span className="material-symbols-outlined text-5xl text-studio-outline">
                                    meeting_room
                                </span>

                                <h3 className="mt-4 text-lg font-semibold">
                                    اختر المساحة والتاريخ أولاً
                                </h3>

                                <p className="mt-2 text-sm text-studio-on-surface-variant">
                                    يرجى المحاولة مرة أخرى.
                                </p>
                            </div>
                        );
                    }

                    if (isLoading) {
                        return (
                            <div className="rounded-2xl border border-dashed border-studio-outline-variant bg-studio-surface-container-highest py-12 text-center">
                                <span className="material-symbols-outlined text-5xl text-studio-outline animate-spin">
                                    progress_activity
                                </span>

                                <h3 className="mt-4 text-lg font-semibold">
                                    اختر المساحة والتاريخ أولاً
                                </h3>
                            </div>
                        );
                    }

                    if (isError) {
                        return (
                            <div className="rounded-2xl border border-dashed border-studio-error bg-studio-surface-container-highest py-12 text-center">
                                <span className="material-symbols-outlined text-5xl text-studio-error">
                                    error
                                </span>

                                <h3 className="mt-4 text-lg font-semibold text-studio-error">
                                    تعذر تحميل المواعيد المتاحة
                                </h3>

                                <p className="mt-2 text-sm text-studio-on-surface-variant">
                                    يرجى المحاولة مرة أخرى.
                                </p>
                            </div>
                        );
                    }

                    if (!generatedSlots.length) {
                        return (
                            <div className="rounded-2xl border border-dashed border-studio-outline-variant bg-studio-surface-container-highest py-12 text-center">
                                <span className="material-symbols-outlined text-5xl text-studio-outline">
                                    event_busy
                                </span>

                                <h3 className="mt-4 text-lg font-semibold">
                                    اختر المساحة والتاريخ أولاً
                                </h3>
                            </div>
                        );
                    }

                    return (
                        <>
                            {field.value && (
                                <div className="mb-5 rounded-xl bg-studio-primary/10 px-4 py-3 text-sm text-studio-primary font-medium">
                                    الموعد المختار: <strong>{field.value}</strong>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                                {generatedSlots.map((slot) => {
                                    const active = field.value === slot.start;
                                    const disabled = slot.state !== "available";

                                    return (
                                        <button
                                            key={slot.start}
                                            type="button"
                                            disabled={disabled}
                                            onClick={() => {
                                                field.onChange(slot.start);
                                                setValue("timeEnd", slot.end, { shouldValidate: true, shouldDirty: true });
                                            }}
                                            className={`group rounded-2xl border p-5 text-right transition-all duration-200 ${active
                                                ? "border-studio-primary bg-studio-primary text-white shadow-lg scale-[1.02]"
                                                : disabled
                                                    ? "border-studio-outline-variant bg-studio-surface-container-low opacity-50 cursor-not-allowed"
                                                    : "border-studio-outline-variant bg-studio-surface-container-highest hover:-translate-y-1 hover:border-studio-primary hover:shadow-lg"
                                                }`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span
                                                    className={`material-symbols-outlined ${active
                                                        ? "text-white"
                                                        : "text-studio-primary"
                                                        }`}
                                                >
                                                    schedule
                                                </span>

                                                {active && (
                                                    <span className="material-symbols-outlined">
                                                        check_circle
                                                    </span>
                                                )}
                                            </div>

                                            <h3 className="mt-5 text-2xl font-bold">
                                                {slot.start}
                                            </h3>

                                            <p
                                                className={`mt-1 text-sm ${active
                                                    ? "text-white/80"
                                                    : "text-studio-on-surface-variant"
                                                    }`}
                                            >
                                                حتى {slot.end}
                                            </p>

                                            {disabled && (
                                                <p className="mt-1 text-xs text-studio-error">
                                                    {SLOT_STATE_LABEL[slot.state]}
                                                </p>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </>
                    );
                }}
            />

            {errors.timeStart && (
                <div className="mt-4 text-studio-error font-studio-label-md text-studio-label-md">
                    {errors.timeStart.message}
                </div>
            )}
        </section>
    );
}

interface CustomerDetailsProps {
    register: UseFormRegister<BookingFormValues>;
    errors: FieldErrors<BookingFormValues>;
}

export function CustomerDetailsSection({ register, errors }: CustomerDetailsProps) {
    return (
        <section>
            <h2 className="font-studio-title-lg text-studio-title-lg text-studio-primary flex items-center gap-2 pb-2 mb-6 relative after:absolute after:bottom-0 after:right-0 after:w-10 after:h-0.5 after:bg-studio-primary after:rounded-full">
                <span className="material-symbols-outlined">person</span>
                بيانات العميل
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant" htmlFor="customer_name">اسم العميل بالكامل</label>
                    <input
                        id="customer_name"
                        type="text"
                        placeholder="أدخل اسم العميل..."
                        {...register("customer_name")}
                        className="bg-studio-surface-container-highest border border-studio-outline-variant text-studio-on-surface rounded-lg px-4 py-3 font-studio-body-md text-studio-body-md w-full"
                    />
                    {errors.customer_name && (
                        <span className="text-studio-error font-studio-label-md text-studio-label-md">{errors.customer_name.message}</span>
                    )}
                </div>

                <div className="flex flex-col gap-2">
                    <label className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant" htmlFor="customer_phone">رقم الهاتف</label>
                    <div className="relative flex">
                        <span dir="ltr" className="bg-studio-surface-variant border border-studio-outline-variant border-l-0 rounded-r-lg px-3 py-3 font-studio-body-md text-studio-on-surface-variant flex items-center">
                            +966
                        </span>
                        <input
                            id="customer_phone"
                            dir="ltr"
                            type="tel"
                            placeholder="5X XXX XXXX"
                            {...register("customer_phone")}
                            className="bg-studio-surface-container-highest border border-studio-outline-variant text-studio-on-surface rounded-l-lg px-4 py-3 font-studio-body-md text-studio-body-md w-full flex-1"
                        />
                    </div>
                    {errors.customer_phone && (
                        <span className="text-studio-error font-studio-label-md text-studio-label-md">{errors.customer_phone.message}</span>
                    )}
                </div>

                <div className="flex flex-col gap-2">
                    <label className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant" htmlFor="customer_email">البريد الإلكتروني (اختياري)</label>
                    <input
                        id="customer_email"
                        dir="ltr"
                        type="email"
                        placeholder="example@domain.com"
                        {...register("customer_email")}
                        className="bg-studio-surface-container-highest border border-studio-outline-variant text-studio-on-surface rounded-lg px-4 py-3 font-studio-body-md text-studio-body-md w-full"
                    />
                    {errors.customer_email && (
                        <span className="text-studio-error font-studio-label-md text-studio-label-md">{errors.customer_email.message}</span>
                    )}
                </div>

                <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant" htmlFor="notes">ملاحظات إضافية (اختياري)</label>
                    <textarea
                        id="notes"
                        rows={3}
                        placeholder="أي طلبات خاصة أو تفاصيل إضافية حول الحجز..."
                        {...register("notes")}
                        className="bg-studio-surface-container-highest border border-studio-outline-variant text-studio-on-surface rounded-lg px-4 py-3 font-studio-body-md text-studio-body-md w-full resize-y"
                    />
                </div>
            </div>
        </section>
    );
}
