"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createInvoiceDraftAction,
  fetchInvoicesAction,
} from "@/features/studio-admin/actions/invoices.actions";
import type { OpenBookingInvoiceInputType } from "@/lib/schemas/inputs/open-booking-invoice-inputs.schema";
import type {
  InvoiceListRow,
  InvoiceMutationResult,
} from "@/lib/supabase/services/invoices.service";
import { getPaymentStatusConfig } from "@/lib/studio-admin/payment-status";

type OpenInvoicePreviewInput = OpenBookingInvoiceInputType & {
  existingInvoiceId?: string | null;
};

const INVOICES_QUERY_KEY = ["studio-admin", "invoices"] as const;

function invoiceListRow(row: InvoiceMutationResult): InvoiceListRow {
  const bookingNumber = row.bookings?.booking_number ?? row.bookings?.id ?? "-";
  const spaceName = row.bookings?.space_name || "أستوديو";
  const serviceName = row.bookings?.service_name || "خدمة الاستوديو";
  return {
    id: row.id,
    invoice_number: row.invoice_number,
    total_amount: Number(row.total_amount ?? 0),
    payment_status_key: row.status ?? "draft",
    payment_status_label: getPaymentStatusConfig(row.status ?? "draft").label,
    issue_date: row.issue_date,
    customer_name: row.customers?.full_name ?? "-",
    booking_label: `${bookingNumber} - ${spaceName} (${serviceName})`,
    booking_number: row.bookings?.booking_number ?? undefined,
  };
}

export function useInvoices() {
  const queryClient = useQueryClient();
  const invoicesQuery = useQuery({
    queryKey: INVOICES_QUERY_KEY,
    queryFn: fetchInvoicesAction,
    retry: 2,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
  const openMutation = useMutation({
    mutationFn: ({ ...input }: OpenInvoicePreviewInput) => createInvoiceDraftAction(input),
    onSuccess: (invoice, input) => {
      toast.success("تم تحديث وفتح الفاتورة بنجاح.");
      queryClient.setQueryData<InvoiceListRow[]>(INVOICES_QUERY_KEY, (current = []) => {
        const nextRow = invoiceListRow(invoice);
        return [nextRow, ...current.filter((row) => row.id !== invoice.id)];
      });
      queryClient.invalidateQueries({ queryKey: INVOICES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "booking-detail", input.booking_id] });
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "bookings"] });
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "invoice"] });
      if (input.existingInvoiceId) {
        queryClient.removeQueries({ queryKey: ["studio-admin", "invoice", input.existingInvoiceId], exact: true });
      }
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "invoice", invoice.id] });
    },
    onError: (error: Error) => {
      console.error("INVOICE ACTION ERROR:", error);
      toast.error(error.message || "تعذر فتح/تحديث الفاتورة الآن.");
    },
  });

  return {
    invoices: invoicesQuery.data ?? [],
    isLoading: invoicesQuery.isLoading,
    isError: invoicesQuery.isError,
    refetchInvoices: invoicesQuery.refetch,
    openInvoice: openMutation.mutate,
    openInvoiceAsync: openMutation.mutateAsync,
    isOpeningInvoice: openMutation.isPending,
  };
}

export type { InvoiceListRow } from "@/lib/supabase/services/invoices.service";
