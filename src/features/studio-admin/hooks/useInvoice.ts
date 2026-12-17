"use client";

import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { invoiceCustomerName } from "@/lib/studio-admin/invoice-customer";
import type { UpdateInvoiceInputType } from "@/lib/schemas/inputs/open-booking-invoice-inputs.schema";
import { editStudioInvoiceAction, saveStudioInvoiceDraftAction, issueStudioInvoiceAction, reissueStudioInvoiceAction, updateInvoiceStatusAction } from "@/features/studio-admin/actions/invoices.actions";
import { hydrateBookingCatalogRow } from "@/lib/supabase/services/booking/booking-catalog.service";
import type { InvoiceStatus } from "@/lib/studio-admin/invoice-status";

export interface InvoiceDetail {
  id: string;
  invoice_number: string;
  issue_date: string;
  due_date: string | null;
  created_at: string;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  discount_percentage: number;
  total_amount: number;
  deposit_required: number;
  amount_paid: number;
  balance_due: number;
  payment_status_key: string;
  payment_status_label: string;
  status: InvoiceStatus;
  notes: string | null;
  source_requirements_version: number | null;
  requirements_provenance: {
    booking_requirements_version: number | null;
    invoice_requirements_version: number | null;
    pricing_review_required: boolean;
    pricing_review_reason: string | null;
    requires_regeneration: boolean;
  };
  customer: {
    id: string;
    full_name: string;
    registered_full_name?: string | null;
    email: string | null;
    whatsapp_number: string;
  };
  booking: {
    id: string;
    customer_name: string | null;
    customer_phone: string | null;
    customer_email: string | null;
    space_type: string | null;
    space_type_id?: string | null;
    service_id?: string | null;
    setup_id?: string | null;
    session_price_config_id?: string | null;
    service_name?: string | null;
    space_name: string | null;
    service_type: string | null;
    setup_type: string | null;
    session_key: string | null;
    session_price: number | null;
    requirements_snapshot: unknown | null;
    requirements_version: number | null;
    pricing_review_required: boolean | null;
    pricing_review_reason: string | null;
    equipment_option: string | null;
    needs_photographer: string | null;
    photographer_equipments: string[] | null;
    booking_customer_type: string | null;
    photographer_rental_type: string | null;
    setup_name: string | null;
    location_address: string | null;
    distance_category: string | null;
    is_indoor_location: boolean | null;
    has_power_supply: string | null;
    location_description: string | null;
    booking_date: string | null;
    booking_statuses: { status_key: string | null } | null;
    updated_at: string | null;
    time_slot_start: string | null;
    time_slot_end: string | null;
    hours_count: number | null;
    base_price: number | null;
    discount_amount: number | null;
    total_amount: number | null;
    deposit_required: number | null;
    amount_paid: number | null;
    balance_due: number | null;
    custom_cameras: number | null;
    custom_teleprompter: boolean | null;
    custom_gimbal: boolean | null;
    script_status: string | null;
    needs_editing: boolean | null;
    editing_type: string | null;
    editing_count: number | null;
    overtime_hours: number | null;
    no_portfolio_fee: boolean | null;
  } | null;
  items: {
    id: string;
    invoice_id: string;
    item_key: string | null;
    item_name: string;
    item_description: string | null;
    description?: string | null;
    unit: string | null;
    quantity: number;
    unit_price: number;
    total_price: number;
    sort_order: number;
  }[];
}

function invoiceQueryKey(id: string) {
  return ["studio-admin", "invoice", id];
}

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

async function invoiceByIdOrBookingId(supabase: ReturnType<typeof createClient>, id: string): Promise<InvoiceRow> {
  const { data: invoiceById, error: invoiceByIdError } = await supabase
    .from("invoices")
    .select("id, booking_id, customer_id, invoice_number, issue_date, due_date, created_at, subtotal, tax_amount, discount_percentage, discount_amount, total_amount, amount_paid, balance_due, status, notes, source_requirements_version, invoice_items(*)")
    .eq("id", id)
    .maybeSingle();

  if (invoiceByIdError) throw invoiceByIdError;
  if (invoiceById) return invoiceById as InvoiceRow;

  const { data: invoiceByBooking, error: invoiceByBookingError } = await supabase
    .from("invoices")
    .select("id, booking_id, customer_id, invoice_number, issue_date, due_date, created_at, subtotal, tax_amount, discount_percentage, discount_amount, total_amount, amount_paid, balance_due, status, notes, source_requirements_version, invoice_items(*)")
    .eq("booking_id", id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (invoiceByBookingError) throw invoiceByBookingError;
  if (!invoiceByBooking) throw new Error("لم يتم العثور على الفاتورة.");

  return invoiceByBooking as InvoiceRow;
}

export function useInvoice(id: string) {
  const queryClient = useQueryClient();
  const supabase = createClient();

  const invoiceQuery = useQuery({
    queryKey: invoiceQueryKey(id),
    queryFn: async (): Promise<InvoiceDetail> => {
      const invoiceRow = await invoiceByIdOrBookingId(supabase, id);

      const { data: bookingData, error: bookingError } = await supabase
        .from("bookings")
        .select("id, customer_name, customer_phone, customer_email, booking_customer_type, photographer_rental_type, photographer_equipments, space_type, space_type_id, service_id, setup_id, session_price_config_id, service_type, session_key, session_price, requirements_snapshot, requirements_version, pricing_review_required, pricing_review_reason, equipment_option, needs_photographer, setup_type, location_address, distance_category, is_indoor_location, has_power_supply, location_description, booking_date, updated_at, time_slot_start, time_slot_end, hours_count, base_price, discount_amount, total_amount, deposit_required, amount_paid, balance_due, payment_status_id, booking_statuses(status_key), custom_cameras, custom_extra_lighting, custom_teleprompter, custom_gimbal, script_status, needs_editing, editing_type, editing_count, overtime_hours, no_portfolio_fee")
        .eq("id", invoiceRow.booking_id)
        .maybeSingle();

      if (bookingError) throw bookingError;

      const booking = bookingData
        ? await hydrateBookingCatalogRow(supabase, bookingData as unknown as NonNullable<InvoiceDetail["booking"]>)
        : null;
      const { data: customerData, error: customerError } = invoiceRow.customer_id
        ? await supabase
          .from("customers")
          .select("id, full_name, email, whatsapp_number")
          .eq("id", invoiceRow.customer_id)
          .maybeSingle()
        : { data: null, error: null };

      if (customerError) throw customerError;

      const customer = customerData as { id: string; full_name: string; email: string | null; whatsapp_number: string } | null;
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
        deposit_required: Number(booking?.deposit_required ?? Math.max(totalAmount * 0.5, 0)),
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
          registered_full_name: customer?.full_name ?? null,
          email: customer?.email ?? booking?.customer_email ?? null,
          whatsapp_number: customer?.whatsapp_number ?? booking?.customer_phone ?? "",
        },
        booking: booking ? { ...booking, space_name: booking.space_name, setup_name: booking.setup_name } : null,
        items: [...(invoiceRow.invoice_items ?? [])].sort(
          (firstItem, secondItem) => Number(firstItem.sort_order) - Number(secondItem.sort_order)
        ),
      };
    },
    enabled: Boolean(id),
    retry: 1,
    staleTime: 30_000,
  });

  const updateMutation = useMutation({
    mutationFn: (input: UpdateInvoiceInputType) => editStudioInvoiceAction(input),
    onSuccess: () => {
      toast.success("تم تحديث الفاتورة بنجاح");
      queryClient.invalidateQueries({ queryKey: invoiceQueryKey(id) });
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "invoices"] });
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "bookings"] });
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "booking-detail"] });
    },
    onError: (error: Error) => {
      console.error("UPDATE INVOICE ERROR:", error);
      toast.error("تعذر تحديث الفاتورة الآن.");
    },
  });

  const refreshInvoice = async () => {
    await queryClient.invalidateQueries({ queryKey: invoiceQueryKey(id) });
    await queryClient.invalidateQueries({ queryKey: ["studio-admin", "invoices"] });
    await queryClient.invalidateQueries({ queryKey: ["studio-admin", "bookings"] });
    await queryClient.invalidateQueries({ queryKey: ["studio-admin", "booking-detail"] });
  };

  const saveDraftMutation = useMutation({
    mutationFn: async (input: {
      items: Array<Pick<InvoiceDetail["items"][number], "item_key" | "item_name" | "item_description" | "unit" | "quantity" | "unit_price">>;
      discountPercentage: number;
      notes: string;
    }) => {
      await saveStudioInvoiceDraftAction(invoiceQuery.data?.id ?? id, input);
    },
    onSuccess: async () => {
      toast.success("تم حفظ مسودة الفاتورة");
      await refreshInvoice();
    },
    onError: (error: Error) => toast.error(error.message || "تعذر حفظ مسودة الفاتورة"),
  });

  const issueMutation = useMutation({
    mutationFn: async () => {
      await issueStudioInvoiceAction(invoiceQuery.data?.id ?? id);
    },
    onSuccess: async () => {
      toast.success("تم إرسال الفاتورة وقفلها");
      await refreshInvoice();
    },
    onError: (error: Error) => toast.error(error.message || "تعذر إصدار الفاتورة"),
  });

  const statusMutation = useMutation({
    mutationFn: async ({ status, reason }: { status: InvoiceStatus; reason?: string }) => {
      await updateInvoiceStatusAction(invoiceQuery.data?.id ?? id, status, reason);
    },
    onSuccess: async () => {
      toast.success("تم تحديث حالة الفاتورة");
      await refreshInvoice();
    },
    onError: (error: Error) => toast.error(error.message || "تعذر تحديث حالة الفاتورة"),
  });

  const reissueMutation = useMutation({
    mutationFn: async (reason: string): Promise<string> => {
      return reissueStudioInvoiceAction(invoiceQuery.data?.id ?? id, reason);
    },
    onSuccess: () => {
      toast.success("تم إلغاء الفاتورة وإنشاء مسودة جديدة");
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "invoices"] });
    },
    onError: (error: Error) => toast.error(error.message || "تعذر إلغاء وإعادة إصدار الفاتورة"),
  });

  return {
    invoice: invoiceQuery.data,
    isLoading: invoiceQuery.isLoading,
    isError: invoiceQuery.isError,
    refetchInvoice: invoiceQuery.refetch,
    updateInvoice: updateMutation.mutate,
    isUpdating: updateMutation.isPending,
    saveDraft: saveDraftMutation.mutateAsync,
    isSavingDraft: saveDraftMutation.isPending,
    issueInvoice: issueMutation.mutateAsync,
    isIssuing: issueMutation.isPending,
    updateStatus: statusMutation.mutateAsync,
    isUpdatingStatus: statusMutation.isPending,
    voidAndReissue: reissueMutation.mutateAsync,
    isReissuing: reissueMutation.isPending,
  };
}
