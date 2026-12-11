// src/lib/schemas/inputs/booking-form-inputs.schema.ts
import { z } from "zod";
import { hasMinimumAdvance, isWorkingDay } from "@/lib/availability";
import { RAW_MEDIA_DELIVERY_VALUES } from "@/lib/booking/raw-media-delivery";

export const nullableTrimmedStringSchema = z
    .string()
    .trim()
    .transform((input) => input || null)
    .nullable()
    .optional();

const CustomerTypeSchema = z.enum(["client", "photographer"]);
const PhotographerRentalTypeSchema = z.enum(["space_only", "space_and_equipment"]);

export const BookingFormSchema = z
    .object({
        customer_type: CustomerTypeSchema.optional().or(z.literal("")),
        photographer_rental_type: PhotographerRentalTypeSchema.optional().or(z.literal("")),
        photographer_equipments: z.array(z.string()).optional().default([]),

        space: z.string().trim().min(1, { message: "الرجاء اختيار المساحة" }),
        service: z.string().trim().optional().or(z.literal("")),
        session: z.string().trim().optional().or(z.literal("")),
        session_price: z.number().min(0).optional().default(0),
        setup: z.string().trim().optional().or(z.literal("")),
        location_address: z.string().trim().optional().or(z.literal("")),
        location_maps_url: z.string().trim().url("أدخل رابط Google Maps صحيحاً").optional().or(z.literal("")),
        distance_category: z.enum(["inside_damietta", "neighboring_gov", "remote_gov"]).nullable().optional(),
        is_indoor_location: z.boolean().nullable().optional(),
        has_power_supply: z.enum(["yes", "no", "unsure"]).nullable().optional(),
        location_description: nullableTrimmedStringSchema,
        attendees: z.number().int().min(1).max(50),
        date: z
            .string()
            .trim()
            .min(1, { message: "الرجاء اختيار التاريخ" })
            .refine((date) => hasMinimumAdvance(date), {
                message: "يرجى اختيار موعد بعد يومين على الأقل.",
            })
            .refine((date) => isWorkingDay(date), {
                message: "الحجز غير متاح يوم الجمعة.",
            }),
        timeStart: z.string().trim().min(1, { message: "الرجاء اختيار وقت البداية" }),
        timeEnd: z.string().trim().min(1, { message: "الرجاء اختيار وقت النهاية" }),
        duration: z.number().int().min(1).max(24, { message: "الحد الأقصى للحجز هو 24 ساعة" }),
        customer_name: z
            .string()
            .trim()
            .min(2, { message: "الرجاء إدخال الاسم الكامل" }),
        confirmation_method: z.enum(["whatsapp", "phone_call"], { message: "الرجاء اختيار طريقة التأكيد المفضلة" }),
        customer_phone: z
            .string()
            .trim()
            .regex(/^\+?\d{10,15}$/, { message: "الرجاء إدخال رقم هاتف صحيح" }),
        customer_email: z
            .string()
            .trim()
            .email({ message: "الرجاء إدخال بريد إلكتروني صحيح" })
            .optional()
            .or(z.literal("")),

        is_manual: z.boolean().optional().default(false),

        script_status: z.string().trim().optional().or(z.literal("")),
        script_idea: z.string().optional().or(z.literal("")),
        script_file_name: z.string().optional().or(z.literal("")),
        script_file_url: z.string().optional().or(z.literal("")),
        script_file_path: z.string().optional().or(z.literal("")),

        equipment_option: z.string().trim().optional().or(z.literal("")),
        needs_photographer: z.string().trim().optional().or(z.literal("")),
        needs_editing: z.string().trim().min(1, { message: "الرجاء تحديد هل تحتاج مونتاج" }),

        editing_type: z.string().optional().or(z.literal("")),
        raw_media_delivery: z.enum(RAW_MEDIA_DELIVERY_VALUES).nullable().optional(),
        custom_cameras: z.string().optional().or(z.literal("")),

        custom_extra_lighting: z.boolean().optional().default(false),
        custom_teleprompter: z.boolean().optional().default(false),
        custom_gimbal: z.boolean().optional().default(false),
        custom_podcast_mic: z.boolean().optional().default(false),
        custom_decoration: z.boolean().optional().default(false),
        custom_makeup_artist: z.boolean().optional().default(false),

        custom_notes: z.string().optional().or(z.literal("")),
        notes: z.string().optional().or(z.literal("")),
    })
    .superRefine((data, ctx) => {
        const customerType = data.customer_type || "client";

        if (customerType === "photographer" && !data.photographer_rental_type) {
            ctx.addIssue({ code: "custom", message: "الرجاء اختيار نوع الإيجار", path: ["photographer_rental_type"] });
        }

        if (data.space === "outdoor") {
            if (!data.location_address) {
                ctx.addIssue({ code: "custom", message: "اكتب عنوان موقع التصوير", path: ["location_address"] });
            }
            if (!data.distance_category) {
                ctx.addIssue({ code: "custom", message: "اختر نطاق المسافة", path: ["distance_category"] });
            }
        } else if (customerType !== "photographer" && !data.setup) {
            ctx.addIssue({ code: "custom", message: "الرجاء اختيار نوع التجهيز", path: ["setup"] });
        }

        if (customerType !== "photographer" && !data.service) {
            ctx.addIssue({ code: "custom", message: "الرجاء اختيار نوع الخدمة", path: ["service"] });
        }
        if (customerType !== "photographer" && !data.script_status) {
            ctx.addIssue({ code: "custom", message: "الرجاء اختيار حالة السكريبت", path: ["script_status"] });
        }
        if (data.script_status === "has-script" && !data.script_file_url) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "الرجاء انتظار اكتمال رفع ملف السكريبت",
                path: ["script_file_name"],
            });
        }
        if (data.needs_editing === "yes" && !data.editing_type) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "الرجاء اختيار نوع المونتاج",
                path: ["editing_type"],
            });
        }
        if (data.needs_editing === "no" && !data.raw_media_delivery) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "الرجاء اختيار طريقة استلام الملفات الخام",
                path: ["raw_media_delivery"],
            });
        }
    });

export type BookingFormValues = z.input<typeof BookingFormSchema>;
