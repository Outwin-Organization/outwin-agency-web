import type { SupabaseClient } from "@supabase/supabase-js";
import { calculateBookingPricing, type BookingPricingInput } from "@/lib/studio-admin/booking-pricing";

interface UpdateBookingPricingInput extends BookingPricingInput {
  bookingId: string;
}

export default async function updateBookingPricing(
  input: UpdateBookingPricingInput,
  supabase: SupabaseClient
) {
  const totals = calculateBookingPricing(input);

  const { data, error } = await supabase
    .from("bookings")
    .update({
      base_price: totals.basePrice,
      discount_amount: totals.discountAmount,
      total_amount: totals.totalAmount,
      deposit_required: totals.depositRequired,
      amount_paid: totals.amountPaid,
      balance_due: totals.balanceDue,
    })
    .eq("id", input.bookingId)
    .select("id, base_price, discount_amount, total_amount, deposit_required, amount_paid, balance_due")
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("Unable to update booking pricing.");

  return data;
}
