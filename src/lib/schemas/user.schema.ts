import { z } from "zod";
import {
    requiredStringValidator,
    requiredNumberValidator,
    requiredEmailValidator,
    requiredPhoneNumber,
} from "./validators";

export const BaseUserSchema = z.object({
    id: z.string().uuid(),
    email: requiredEmailValidator(),
    full_name: requiredStringValidator(),
    role: z.enum(["studio_manager", "account_manager", "management"]),
    created_at: z.string().datetime(),
});

const ManagerSchema = BaseUserSchema.extend({
    user_id: z.string().uuid(),
    phone: requiredPhoneNumber(),
    is_active: z.boolean(),
});

export const StudioManagerSchema = ManagerSchema;
export const AccountManagerSchema = ManagerSchema;

export type StudioManager = z.infer<typeof StudioManagerSchema>;
export type AccountManager = z.infer<typeof AccountManagerSchema>;

export const CustomerSchema = z.object({
    id: z.string().uuid(),
    full_name: requiredStringValidator(),
    whatsapp_number: requiredPhoneNumber(),
    email: requiredEmailValidator(),
    customer_type: requiredStringValidator(),
    is_new: z.boolean(),
    total_bookings: requiredNumberValidator(),
    total_revenue: requiredNumberValidator(),
    last_booking_date: z.string().datetime().nullable(),
});

export const AccountManagerAssignmentSchema = z.object({
    id: z.string().uuid(),
    booking_id: z.string().uuid(),
    account_manager_id: z.string().uuid(),
    assigned_at: z.string().datetime().default(() => new Date().toISOString()),
    assigned_by: z.string().uuid(),
    status: z.enum(["pending", "active", "completed", "cancelled"]),
    notes: z.string().nullish(),
});

export const CustomerTypeSchema = z.object({
    id: z.string().uuid(),
    type_key: requiredStringValidator(),
    type_name_ar: requiredStringValidator(),
    type_name_en: requiredStringValidator(),
    min_advance_hours: requiredNumberValidator(),
});

export type CustomerType = z.infer<typeof CustomerTypeSchema>;

export type BaseUser = z.infer<typeof BaseUserSchema>;

export type User =
    | (BaseUser & { role: 'studio_manager'; profile: StudioManager })
    | (BaseUser & { role: 'account_manager'; profile: AccountManager })
    | (BaseUser & { role: 'management'; profile: null });

