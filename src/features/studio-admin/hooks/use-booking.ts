"use client";

import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { createPublicBookingAction, updateBookingAction, type UpdateBookingActionInput } from "@/features/studio-admin/actions/booking";
import { deleteStudioBookingAction } from "@/features/studio-admin/actions/studio-mutations.actions";
import fetchAllBookings from "@/lib/supabase/services/booking/fetch-all-bookings.service";
import type { BookingFormValues } from "@/lib/schemas/inputs/booking-form-inputs.schema";
import { createClient } from "@/lib/supabase/client";

const BOOKINGS_QUERY_KEY = ["studio-admin", "bookings"];
const ADD_BOOKING_ERROR_MESSAGE = "تعذر إضافة الحجز الآن. برجاء المحاولة مرة أخرى.";
const UPDATE_BOOKING_ERROR_MESSAGE = "تعذر تحديث الحجز الآن. برجاء المحاولة مرة أخرى.";
const DELETE_BOOKING_ERROR_MESSAGE = "تعذر حذف الحجز الآن. برجاء المحاولة مرة أخرى.";

function safeToastMessage(error: Error, fallback: string) {
    return /[\u0600-\u06FF]/.test(error.message) ? error.message : fallback;
}

function useBooking() {
    const queryClient = useQueryClient();
    const supabase = useMemo(() => createClient(), []);

    const bookingsQuery = useQuery({
        queryKey: BOOKINGS_QUERY_KEY,
        queryFn: () => fetchAllBookings(supabase),
        staleTime: 30_000,
    });

    const invalidateBookings = () => {
        queryClient.invalidateQueries({ queryKey: BOOKINGS_QUERY_KEY });
        queryClient.invalidateQueries({ queryKey: ["studio-admin", "calendar-data"] });
        queryClient.invalidateQueries({ queryKey: ["studio-admin", "slot-availability"] });
        queryClient.invalidateQueries({ queryKey: ["studio-admin", "booking-detail"] });
        queryClient.invalidateQueries({ queryKey: ["studio-admin", "invoices"] });
        queryClient.invalidateQueries({ queryKey: ["studio-admin", "invoice"] });
    };

    const addBooking = useMutation({
        mutationFn: async (data: BookingFormValues) => {
            const result = await createPublicBookingAction(data);
            if (!result.success) {
                throw new Error(result.error || ADD_BOOKING_ERROR_MESSAGE);
            }
            return result;
        },
        onSuccess: () => {
            toast.success("تم إنشاء الحجز بنجاح");
            invalidateBookings();
        },
        onError: (error: Error) => {
            toast.error(safeToastMessage(error, ADD_BOOKING_ERROR_MESSAGE));
        },
    });

    const updateBooking = useMutation({
        mutationKey: ["update-booking"],
        mutationFn: async (data: UpdateBookingActionInput) => {
            const result = await updateBookingAction(data);
            if (!result.success) {
                throw new Error(result.error || UPDATE_BOOKING_ERROR_MESSAGE);
            }
            return result;
        },
        onSuccess: () => {
            toast.success("تم تحديث الحجز بنجاح");
            invalidateBookings();
        },
        onError: (error: Error) => {
            toast.error(safeToastMessage(error, UPDATE_BOOKING_ERROR_MESSAGE));
        },
    });

    const deleteBooking = useMutation({
        mutationKey: ["delete-booking"],
        mutationFn: (id: string) => deleteStudioBookingAction(id),
        onSuccess: () => {
            toast.success("تم حذف الحجز بنجاح");
            invalidateBookings();
        },
        onError: () => {
            toast.error(DELETE_BOOKING_ERROR_MESSAGE);
        },
    });

    return {
        bookings: bookingsQuery.data ?? [],
        bookingsError: bookingsQuery.error,
        addBooking: addBooking.mutate,
        updateBooking: updateBooking.mutate,
        deleteBooking: deleteBooking.mutate,
        isLoading: addBooking.isPending || deleteBooking.isPending || updateBooking.isPending || bookingsQuery.isLoading,
    };
}

export default useBooking;
