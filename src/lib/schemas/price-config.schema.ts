import { z } from 'zod';

export const priceConfigSchema = z.object({
    id: z.string().uuid().optional(),
    key: z.string().min(1, 'Key is required'),
    name_ar: z.string().min(1, 'الاسم بالعربية مطلوب'),
    name_en: z.string().min(1, 'English name is required'),
    price_type: z.enum([
        'per_hour',
        'per_session',
        'per_unit',
        'percentage',
        'per_day',
    ]),
    unit_label_ar: z.string().min(1, 'الوصف بالعربية مطلوب'),
    unit_label_en: z.string().min(1, 'English unit label is required'),
    price: z.number().min(0, 'السعر يجب أن يكون أكبر من أو يساوي 0'),
    currency: z.string().default('EGP'),
    is_active: z.boolean().default(true),
    updated_at: z.string().optional(),
    updated_by: z.string().uuid().nullable().optional(),
});

export const updatePriceConfigSchema = z.object({
    id: z.string().uuid(),
    price: z.number().min(0, 'السعر يجب أن يكون أكبر من أو يساوي 0').optional(),
    name_ar: z.string().trim().min(1, 'الاسم بالعربية مطلوب').optional(),
    name_en: z.string().trim().min(1, 'English name is required').optional(),
    updated_by: z.string().uuid().optional(),
}).refine(
    (value) => value.price !== undefined || value.name_ar !== undefined || value.name_en !== undefined,
    { message: 'يجب إرسال حقل واحد على الأقل للتحديث' }
);

export type PriceConfig = z.infer<typeof priceConfigSchema>;
export type UpdatePriceConfigInput = z.infer<typeof updatePriceConfigSchema>;