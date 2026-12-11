import { readFileSync } from "fs";
import path from "path";

function source(relativePath: string): string {
  return readFileSync(path.join(process.cwd(), relativePath), "utf8");
}

describe("invoice layered architecture", () => {
  it("keeps database clients and queries out of the React hook", () => {
    const hook = source("src/features/studio-admin/hooks/useInvoices.ts");

    expect(hook).toContain("fetchInvoicesAction");
    expect(hook).toContain("createInvoiceDraftAction");
    expect(hook).not.toContain("createClient");
    expect(hook).not.toContain(".from(");
    expect(hook).not.toContain(".rpc(");
  });

  it("places invoice persistence and status RPC calls in the invoice service", () => {
    const service = source("src/lib/supabase/services/invoices.service.ts");

    expect(service).toContain('from("invoices")');
    expect(service).toContain('from("invoice_items")');
    expect(service).toContain('from("bookings")');
    expect(service).toContain('rpc("update_invoice_status"');
    expect(service).toContain("resolveBookingCatalog");
    expect(service).toContain("generateInvoiceItemsWithMetadataFromBooking");
    expect(service).toContain("pricing_review_required");
    expect(service).toContain("pricing_review_reason");
    expect(service).toContain("if (deleteError) throw deleteError");
  });

  it("authorizes reads and writes before invoking invoice services", () => {
    const actions = source("src/features/studio-admin/actions/invoices.actions.ts");

    expect(actions).toContain('READ_ROLES = new Set(["account_manager", "studio_manager", "management"])');
    expect(actions).toContain('WRITE_ROLES = new Set(["account_manager", "studio_manager", "management"])');
    expect(actions).toContain("OpenBookingInvoiceInputsSchema.parse(input)");
    expect(actions).toContain('revalidatePath("/studio/invoices")');
  });

  it("opens the generated invoice from booking details", () => {
    const hook = source("src/features/studio-admin/hooks/useInvoices.ts");
    const modal = source("src/components/studio/bookings/BookingDetailModal.tsx");

    expect(hook).toContain("existingInvoiceId");
    expect(hook).toContain('removeQueries({ queryKey: ["studio-admin", "invoice", input.existingInvoiceId], exact: true })');
    expect(modal).toContain("openInvoiceAsync");
    expect(modal).toContain("existingInvoiceId: detail.displayMetadata.bookingInvoiceId");
    expect(modal).toContain("hasUnsavedRequirementChanges");
    expect(modal).toContain("احفظ تعديلات متطلبات الحجز أولاً قبل فتح أو تحديث الفاتورة.");
    expect(modal).toContain("router.push(`/invoices/${invoice.id}/preview`)");
    expect(modal).toContain("discount_amount: pricing.discountAmount");
  });
});
