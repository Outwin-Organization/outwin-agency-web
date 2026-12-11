/**
 * Single source of truth for building wa.me deep links across the studio
 * admin. Previously duplicated inline in BookingCard, BookingCustomerCard,
 * BookingDetailModal, and useSendInvoiceWhatsApp — consolidated here.
 */

/** Studio WhatsApp contact number (digits only, no +). */
export const STUDIO_WHATSAPP_NUMBER = "201029752463";

export function buildWaMeLink(phone: string, message?: string): string {
  const digitsOnly = phone.replace(/[^\d]/g, "");
  return message ? `https://wa.me/${digitsOnly}?text=${encodeURIComponent(message)}` : `https://wa.me/${digitsOnly}`;
}
