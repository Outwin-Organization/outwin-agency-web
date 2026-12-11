import { readFileSync } from "fs";
import path from "path";

function source(relativePath: string): string {
  return readFileSync(path.join(process.cwd(), relativePath), "utf8");
}

describe("booking requirements sync contract", () => {
  it("persists canonical booking requirements and blocks unavailable packages on public submit", () => {
    const actionSource = source("src/features/booking/public/actions/create-booking.actions.ts");

    expect(actionSource).toContain("getSessionOption");
    expect(actionSource).toContain("!selectedSession");
    expect(actionSource).toContain("الباقة المختارة غير متاحة لهذا المكان ونوع المحتوى.");
    expect(actionSource).toContain("requirements_snapshot: requirementsSnapshot");
    expect(actionSource).toContain("requirements_version: requirementsSnapshot.version");
    expect(actionSource).toContain("pricing_review_required: false");
    expect(actionSource).toContain("session_price: computedPricing.sessionPrice");
    expect(actionSource).toContain("const summary = buildBookingRequirementsSummary(requirementsSnapshot);");
    expect(actionSource).toContain("data: { id: bookingId, bookingNumber, summary }");
  });

  it("renders the public success summary from the saved booking payload", () => {
    const formSource = source("src/features/booking/public/components/booking/BookingForm.tsx");
    const hookSource = source("src/features/booking/public/hooks/useBooking.ts");

    expect(hookSource).toContain("CreatePublicBookingResult");
    expect(formSource).toContain("const [submittedBooking, setSubmittedBooking]");
    expect(formSource).toContain("setSubmittedBooking(res.data)");
    expect(formSource).toContain("const summary = submittedBooking?.summary ?? null;");
    expect(formSource).toContain("...summaryLines.map((line) => ({");
    expect(formSource).toContain("line.code ? `${line.label} (${line.code})` : line.label");
    expect(formSource).toContain("line.priceText ? `${line.value} - ${line.priceText}` : line.value");
    expect(formSource).toContain("summary?.confirmationMethodText || confirmationMethodText");
  });

  it("keeps booking detail payloads snapshot-aware for modal and legacy fallback consumers", () => {
    const detailServiceSource = source("src/lib/supabase/services/booking/get-booking-detail-by-id.service.ts");
    const detailHookSource = source("src/features/studio-admin/hooks/useBookingDetail.ts");
    const bookingSchemaSource = source("src/lib/schemas/booking.schema.ts");

    expect(detailServiceSource).toContain("export type ExpandedBookingDetail = Booking & {");
    expect(detailServiceSource).toContain("return {");
    expect(detailServiceSource).toContain("...row,");
    expect(detailHookSource).toContain("queryFn: () => fetchBookingDetailAction(id as string)");
    expect(bookingSchemaSource).toContain("requirements_snapshot: z.unknown().nullish()");
    expect(bookingSchemaSource).toContain("requirements_version: z.number().int().min(1).nullish()");
    expect(bookingSchemaSource).toContain("pricing_review_required: z.boolean().nullish()");
    expect(bookingSchemaSource).toContain("pricing_review_reason: z.string().nullish()");
  });

  it("refreshes stale invoices from requirements provenance while keeping booking context visible", () => {
    const previewSource = source("src/app/(invoices)/invoices/[id]/preview/page.tsx");
    const printTemplateSource = source("src/app/(invoices)/invoices/[id]/preview/_components/InvoicePrintTemplate.tsx");
    const sidebarSource = source("src/app/(invoices)/invoices/[id]/preview/_components/InvoiceSidebar.tsx");

    expect(previewSource).toContain("function bookingNeedsItemRegeneration");
    expect(previewSource).toContain("invoice.requirements_provenance.requires_regeneration");
    expect(previewSource).toContain("openInvoice({");
    expect(printTemplateSource).toContain("buildBookingRequirementsSummary(readBookingRequirementsSnapshot(invoice.booking))");
    expect(sidebarSource).toContain("buildBookingRequirementsSummary(readBookingRequirementsSnapshot(invoice.booking))");
  });

  it("provides manager-only synchronization of required pricing rows", () => {
    const pricesPageSource = source("src/app/studio/(dashboard)/prices/page.tsx");

    expect(pricesPageSource).toContain("syncRequiredConfigs");
    expect(pricesPageSource).toContain("handleSyncRequired");
    expect(pricesPageSource).toContain("{canManageStudio && <Button");
  });

  it("keeps booking and booking-modal requirement displays aligned with RTL time output", () => {
    const formSource = source("src/features/booking/public/components/booking/BookingForm.tsx");
    const modalSource = source("src/components/studio/bookings/BookingDetailModal.tsx");

    expect(formSource).toContain('dir={label === "الوقت" ? "rtl" : undefined}');
    expect(formSource).toContain("formatSlotRange12h(form.timeStart, form.timeEnd)");
    expect(modalSource).toContain("formatSlotTime12h(detail.time_slot_start?.slice(0, 5) ?? \"\")");
    expect(modalSource).toContain("formatSlotTime12h(detail.time_slot_end?.slice(0, 5) ?? \"\")");
  });
});
