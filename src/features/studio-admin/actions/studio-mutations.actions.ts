'use server';

import { z } from 'zod';
import { authorizeStudioAccess } from '@/lib/studio-admin/authorize';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { BlockSlotInputsSchema } from '@/lib/schemas/inputs/block-slot-inputs.schema';
import { RecordPaymentInputsSchema } from '@/lib/schemas/inputs/record-payment-inputs.schema';
import { recordStudioPayment } from '@/lib/supabase/services/studio-payment.service';
import { SlotConflictError, DayAlreadyBlockedError } from '@/lib/supabase/services/booking/create-blocked-slot.service';
import {
  deleteStudioBooking,
  blockStudioSlot,
  unblockStudioSlot,
  changeStudioBookingStatus,
  recordStudioMessage,
} from '@/lib/supabase/services/studio-mutations.service';

export async function deleteStudioBookingAction(id: unknown) {
  await authorizeStudioAccess(true);
  return deleteStudioBooking(await createSupabaseServerClient(), z.string().uuid().parse(id));
}

export async function blockStudioSlotAction(input: unknown) {
  await authorizeStudioAccess(true);
  try {
    return await blockStudioSlot(await createSupabaseServerClient(), BlockSlotInputsSchema.parse(input));
  } catch (error) {
    if (error instanceof SlotConflictError) return { error: 'slot_conflict' as const, conflicts: error.conflicts };
    if (error instanceof DayAlreadyBlockedError) return { error: 'day_blocked' as const, block: error.block };
    throw error;
  }
}

export async function unblockStudioSlotAction(id: unknown) {
  await authorizeStudioAccess(true);
  return unblockStudioSlot(await createSupabaseServerClient(), z.string().uuid().parse(id));
}

export async function changeStudioBookingStatusAction(input: unknown) {
  await authorizeStudioAccess(true);
  const values = z.object({
    bookingId: z.string().uuid(),
    status: z.enum(['pending', 'under_review', 'confirmed', 'completed', 'cancelled', 'expired']),
    reason: z.string().optional(),
  }).parse(input);
  return changeStudioBookingStatus(await createSupabaseServerClient(), values);
}

export async function recordStudioPaymentAction(input: unknown) {
  const user = await authorizeStudioAccess(true);
  return recordStudioPayment(await createSupabaseServerClient(), RecordPaymentInputsSchema.parse(input), user.id);
}

export async function recordStudioMessageAction(input: unknown) {
  await authorizeStudioAccess(true);
  const values = z.object({
    message_type: z.enum(['invoice_send', 'invoice_resend', 'booking_confirmation', 'request_more_info']),
    recipient_number: z.string().regex(/^\+?\d{10,15}$/),
    message_body: z.string().min(1),
    invoice_id: z.string().uuid().optional(),
    booking_id: z.string().uuid().optional(),
  }).parse(input);
  return recordStudioMessage(await createSupabaseServerClient(), values);
}
