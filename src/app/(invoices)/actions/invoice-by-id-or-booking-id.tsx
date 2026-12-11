"use server";

import type { InvoiceDetail } from "@/features/studio-admin/hooks/useInvoice";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { invoiceCustomerName } from "@/lib/studio-admin/invoice-customer";
import { hydrateBookingCatalogRow } from "@/lib/supabase/services/booking/booking-catalog.service";
import type { InvoiceStatus } from "@/lib/studio-admin/invoice-status";

type InvoiceRow = {
    id: string;
    booking_id: string;
    customer_id: string | null;
    invoice_number: string;
    issue_date: string;
    due_date: string | null;
    created_at: string;
    subtotal: number | null;
    tax_amount: number | null;
    discount_amount: number | null;
    discount_percentage: number | null;
    total_amount: number | null;
    amount_paid: number | null;
    balance_due: number | null;
    status: string | null;
    notes: string | null;
    source_requirements_version: number | null;
    invoice_items: InvoiceDetail["items"] | null;
};

async function invoiceByIdOrBookingId(
    id: string
): Promise<InvoiceRow> {
    const sessionClient = await createSupabaseServerClient();
    const { data: { user } } = await sessionClient.auth.getUser();
    if (!user) throw new Error("Unauthenticated");
    const { data: profile } = await sessionClient.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (!profile || !["account_manager", "studio_manager"].includes(profile.role)) {
        throw new Error("Unauthorized");
    }

    const supabase = createSupabaseAdminClient();

    const { data: invoiceById, error: invoiceByIdError } = await supabase
        .from("invoices")
        .select(
            "id, booking_id, customer_id, invoice_number, issue_date, due_date, created_at, subtotal, tax_amount, discount_percentage, discount_amount, total_amount, amount_paid, balance_due, status, notes, source_requirements_version, invoice_items(*)"
        )
        .eq("id", id)
        .maybeSingle();

    if (invoiceByIdError) throw invoiceByIdError;

    if (invoiceById) {
        return invoiceById as InvoiceRow;
    }

    const { data: invoiceByBooking, error: invoiceByBookingError } =
        await supabase
            .from("invoices")
            .select(
                "id, booking_id, customer_id, invoice_number, issue_date, due_date, created_at, subtotal, tax_amount, discount_percentage, discount_amount, total_amount, amount_paid, balance_due, status, notes, source_requirements_version, invoice_items(*)"
            )
            .eq("booking_id", id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

    if (invoiceByBookingError) throw invoiceByBookingError;

    if (!invoiceByBooking) {
        throw new Error("لم يتم العثور على الفاتورة.");
    }

    return invoiceByBooking as InvoiceRow;
}

export async function getInvoiceAction(
    id: string
): Promise<InvoiceDetail> {
    const supabase = await createSupabaseAdminClient();

    const invoiceRow = await invoiceByIdOrBookingId(id);

    const { data: bookingData, error: bookingError } = await supabase
        .from("bookings")
        .select(
            "id, customer_name, customer_phone, customer_email, booking_customer_type, photographer_rental_type, photographer_equipments, space_type, space_type_id, service_id, setup_id, session_price_config_id, service_type, setup_type, session_key, session_price, requirements_snapshot, requirements_version, pricing_review_required, pricing_review_reason, equipment_option, needs_photographer, location_address, distance_category, is_indoor_location, has_power_supply, location_description, booking_date, time_slot_start, time_slot_end, hours_count, base_price, discount_amount, total_amount, deposit_required, amount_paid, balance_due, payment_status_id, booking_statuses(status_key), custom_cameras, custom_extra_lighting, custom_teleprompter, custom_gimbal, script_status, needs_editing, editing_type, editing_count, overtime_hours, no_portfolio_fee"
        )
        .eq("id", invoiceRow.booking_id)
        .maybeSingle();

    if (bookingError) throw bookingError;

    const booking = bookingData
      ? await hydrateBookingCatalogRow(supabase, bookingData as unknown as NonNullable<InvoiceDetail["booking"]>)
      : null;
    const { data: customerData, error: customerError } =
        invoiceRow.customer_id
            ? await supabase
                .from("customers")
                .select("id, full_name, email, whatsapp_number")
                .eq("id", invoiceRow.customer_id)
                .maybeSingle()
            : { data: null, error: null };

    if (customerError) throw customerError;

    const customer = customerData as {
        id: string;
        full_name: string;
        email: string | null;
        whatsapp_number: string;
    } | null;

    const subtotal = Number(invoiceRow.subtotal ?? 0);
    const discountAmount = Number(invoiceRow.discount_amount ?? 0);
    const totalAmount = Number(invoiceRow.total_amount ?? 0);
    const amountPaid = Number(invoiceRow.amount_paid ?? 0);
    const balanceDue = Number(invoiceRow.balance_due ?? 0);
    const bookingRequirementsVersion = booking?.requirements_version ?? null;
    const invoiceRequirementsVersion = invoiceRow.source_requirements_version ?? null;
    const pricingReviewRequired = Boolean(booking?.pricing_review_required);
    const pricingReviewReason = booking?.pricing_review_reason ?? null;
    const requiresRegeneration =
        invoiceRow.status === "draft" && (
            pricingReviewRequired ||
            (Number(bookingRequirementsVersion ?? 0) > 0 && bookingRequirementsVersion !== invoiceRequirementsVersion)
        );

    return {
        id: invoiceRow.id,
        invoice_number: invoiceRow.invoice_number,
        issue_date: invoiceRow.issue_date,
        due_date: invoiceRow.due_date,
        created_at: invoiceRow.created_at,
        subtotal,
        tax_amount: Number(invoiceRow.tax_amount ?? 0),
        discount_amount: discountAmount,
        discount_percentage: Number(invoiceRow.discount_percentage ?? (subtotal > 0 ? discountAmount * 100 / subtotal : 0)),
        total_amount: totalAmount,
        deposit_required: Math.max(totalAmount * 0.5, 0),
        amount_paid: amountPaid,
        balance_due: balanceDue,
        payment_status_key: invoiceRow.status ?? "unpaid",
        payment_status_label: invoiceRow.status ?? "Pending Payment",
        status: (invoiceRow.status ?? "draft") as InvoiceStatus,
        notes: invoiceRow.notes ?? null,
        source_requirements_version: invoiceRow.source_requirements_version ?? null,
        requirements_provenance: {
            booking_requirements_version: bookingRequirementsVersion,
            invoice_requirements_version: invoiceRequirementsVersion,
            pricing_review_required: pricingReviewRequired,
            pricing_review_reason: pricingReviewReason,
            requires_regeneration: requiresRegeneration,
        },
        customer: {
            id: customer?.id ?? invoiceRow.customer_id ?? "unknown-customer",
            full_name: invoiceCustomerName(booking?.customer_name, customer?.full_name),
            email: customer?.email ?? booking?.customer_email ?? null,
            whatsapp_number:
                customer?.whatsapp_number ??
                booking?.customer_phone ??
                "",
        },
        booking: booking
            ? {
                ...booking,
                space_name: booking.space_name,
                setup_name: booking.setup_name,
            }
            : null,
        items: invoiceRow.invoice_items ?? [],
    };
}
