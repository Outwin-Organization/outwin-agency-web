import type { BookingFormValues } from "@/lib/schemas/inputs/booking-form-inputs.schema";

export function resolveBookingCustomerType(input: BookingFormValues) {
  return input.customer_type === "photographer" ? "photographer" : "client";
}

export function resolveBookingServiceType(input: BookingFormValues) {
  return resolveBookingCustomerType(input) === "photographer" ? "photographer_rental" : input.service;
}

export function resolveBookingSetupType(input: BookingFormValues) {
  if (resolveBookingCustomerType(input) === "photographer") return input.photographer_rental_type || "space_only";
  return input.space === "outdoor" ? "outdoor" : input.setup;
}
