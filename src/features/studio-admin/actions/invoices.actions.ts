"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { editStudioInvoice, saveStudioInvoiceDraft, issueStudioInvoice, reissueStudioInvoice } from "@/lib/supabase/services/invoice-mutations.service";
import {
  OpenBookingInvoiceInputsSchema,
  UpdateInvoiceInputsSchema,
} from "@/lib/schemas/inputs/open-booking-invoice-inputs.schema";
import { fetchProfile } from "@/lib/supabase/services/auth/user/fetch-profile.service";
import { fetchUser } from "@/lib/supabase/services/auth/user/fetch-user.service";
import {
  createInvoiceDraft,
  fetchInvoiceById,
  fetchInvoices,
  updateInvoiceStatus,
  upsertInvoiceItems,
  type InvoiceItemInput,
} from "@/lib/supabase/services/invoices.service";

const UUID_SCHEMA = z.string().uuid();
const STATUS_SCHEMA = z.enum([
  "sent",
  "awaiting_approval",
  "awaiting_payment",
  "partial",
  "paid",
  "cancelled",
]);
const INVOICE_ITEM_SCHEMA = z.object({
  item_key: z.string().min(1).nullable().optional(),
  item_name: z.string().trim().min(1),
  item_description: z.string().trim().nullable().optional(),
  quantity: z.number().nonnegative(),
  unit: z.string().trim().nullable().optional(),
  unit_price: z.number().nonnegative(),
  total_price: z.number().nonnegative(),
  sort_order: z.number().int().nonnegative().optional(),
});
const READ_ROLES = new Set(["account_manager", "studio_manager"]);
const WRITE_ROLES = new Set(["studio_manager"]);

async function authorize(allowedRoles: Set<string>) {
  const user = await fetchUser();
  if (!user) throw new Error("Authentication is required.");
  const profile = await fetchProfile(user.id);
  if (!profile || !allowedRoles.has(profile.role)) throw new Error("You do not have permission to access invoices.");
  return user;
}

function logActionError(action: string, error: unknown): void {
  console.error(`[invoices.actions] ${action}`, error);
}

export async function fetchInvoicesAction() {
  await authorize(READ_ROLES);
  try {
    return await fetchInvoices();
  } catch (error) {
    logActionError("fetchInvoices", error);
    throw error;
  }
}

export async function fetchInvoiceByIdAction(id: string) {
  await authorize(READ_ROLES);
  try {
    return await fetchInvoiceById(UUID_SCHEMA.parse(id));
  } catch (error) {
    logActionError("fetchInvoiceById", error);
    throw error;
  }
}

export async function createInvoiceDraftAction(input: unknown) {
  await authorize(WRITE_ROLES);
  try {
    const invoice = await createInvoiceDraft(OpenBookingInvoiceInputsSchema.parse(input));
        revalidatePath("/ar/invoices");
        revalidatePath("/en/invoices");
    revalidatePath(`/ar/invoices/${invoice.id}/preview`);
    revalidatePath(`/en/invoices/${invoice.id}/preview`);
    return invoice;
  } catch (error) {
    logActionError("createInvoiceDraft", error);
    throw error;
  }
}

export async function updateInvoiceStatusAction(id: string, newStatus: string, reason?: string) {
  await authorize(WRITE_ROLES);
  try {
    const invoiceId = UUID_SCHEMA.parse(id);
    await updateInvoiceStatus(invoiceId, STATUS_SCHEMA.parse(newStatus), reason);
        revalidatePath("/ar/invoices");
        revalidatePath("/en/invoices");
    revalidatePath(`/ar/invoices/${invoiceId}/preview`);
    revalidatePath(`/en/invoices/${invoiceId}/preview`);
    return { success: true as const, id: invoiceId };
  } catch (error) {
    logActionError("updateInvoiceStatus", error);
    throw error;
  }
}

export async function upsertInvoiceItemsAction(id: string, items: InvoiceItemInput[]) {
  await authorize(WRITE_ROLES);
  try {
    const invoiceId = UUID_SCHEMA.parse(id);
    await upsertInvoiceItems(invoiceId, z.array(INVOICE_ITEM_SCHEMA).min(1).parse(items));
        revalidatePath("/ar/invoices");
        revalidatePath("/en/invoices");
    revalidatePath(`/ar/invoices/${invoiceId}/preview`);
    revalidatePath(`/en/invoices/${invoiceId}/preview`);
    return { success: true as const, id: invoiceId };
  } catch (error) {
    logActionError("upsertInvoiceItems", error);
    throw error;
  }
}

export async function editStudioInvoiceAction(input: unknown) {
  await authorize(WRITE_ROLES);
  return editStudioInvoice(await createSupabaseServerClient(), UpdateInvoiceInputsSchema.parse(input));
}

export async function saveStudioInvoiceDraftAction(id: unknown, input: unknown) {
  await authorize(WRITE_ROLES);
  const values = z.object({
    items: z.array(INVOICE_ITEM_SCHEMA.omit({ total_price: true })).min(1),
    discountPercentage: z.number().min(0).max(100),
    notes: z.string(),
  }).parse(input);
  return saveStudioInvoiceDraft(await createSupabaseServerClient(), UUID_SCHEMA.parse(id), values);
}

export async function issueStudioInvoiceAction(id: unknown) {
  await authorize(WRITE_ROLES);
  return issueStudioInvoice(await createSupabaseServerClient(), UUID_SCHEMA.parse(id));
}

export async function reissueStudioInvoiceAction(id: unknown, reason: unknown) {
  await authorize(WRITE_ROLES);
  return reissueStudioInvoice(await createSupabaseServerClient(), UUID_SCHEMA.parse(id), z.string().parse(reason));
}
