"use client";

import { useMutation } from "@tanstack/react-query";
import { createPublicBookingAction } from "@/features/booking/public/actions/create-booking.actions";

export type CreatePublicBookingResult = Awaited<
  ReturnType<typeof createPublicBookingAction>
>;

export function useBooking() {
  const createMutation = useMutation<
    CreatePublicBookingResult,
    Error,
    Parameters<typeof createPublicBookingAction>[0]
  >({ mutationFn: createPublicBookingAction });

  return {
    createBooking: createMutation.mutateAsync,
    isCreatingBooking: createMutation.isPending,
  };
}
