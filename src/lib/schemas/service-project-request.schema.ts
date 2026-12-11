import { z } from 'zod';

export const ServiceProjectRequestSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^\+?[\d\s().-]{7,20}$/),
  email: z.string().trim().email().max(254).or(z.literal('')).optional().transform((email) => email || undefined),
  service: z.string().trim().min(1).max(120),
  scope: z.string().trim().min(30).max(3000),
  audience: z.string().trim().min(10).max(1000),
  budget: z.string().trim().min(1).max(120),
  timeline: z.string().trim().min(1).max(120),
  notes: z.string().trim().max(2000).optional().default(''),
});

export type ServiceProjectRequest = z.infer<typeof ServiceProjectRequestSchema>;
