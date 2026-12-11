﻿import { buildBookingFieldGroups } from "@/components/studio/bookings/BookingDetailModal";
import type { ExpandedBookingDetail } from "@/lib/supabase/services/booking/get-booking-detail-by-id.service";
import { editableDefaults } from "@/components/studio/bookings/BookingDetailModal";

jest.mock("@/i18n/routing", () => ({ Link: jest.fn() }));
jest.mock("@/features/studio-admin/hooks/useInvoices", () => ({ useInvoices: jest.fn() }));
jest.mock("@/features/studio-admin/hooks/useBookingDetail", () => ({ __esModule: true, default: jest.fn() }));
jest.mock("@/features/studio-admin/actions/booking/update-booking.action", () => ({ updateBookingAction: jest.fn() }));
jest.mock("@/features/studio-admin/hooks/use-space", () => ({ __esModule: true, default: jest.fn() }));
jest.mock("@/features/studio-admin/hooks/useSetups", () => ({ __esModule: true, default: jest.fn() }));
jest.mock("@/components/studio/bookings/BookingStatusModal", () => ({ BookingStatusModal: jest.fn() }));

function bookingDetail(overrides: Partial<ExpandedBookingDetail> = {}): ExpandedBookingDetail {
  return {
    id: "booking-1",
    customer_id: "customer-1",
    customer_type: "individual",
    customer_name: "Amina Hassan",
    customer_phone: "+201001112223",
    customer_email: "amina@example.com",
    space_type: "space-1",
    service_type: "service-1",
    setup_type: "setup-1",
    booking_date: "2026-08-01",
    time_slot_start: "10:00:00",
    time_slot_end: "12:00:00",
    hours_count: 2,
    status_id: "status-1",
    payment_status_id: "payment-1",
    manual_price: null,
    is_manual: true,
    expires_at: null,
    crew_notified: false,
    created_by: "profile-1",
    booking_number: "BK-20260801-0001",
    created_at: "2026-07-28T00:00:00.000Z",
    updated_at: "2026-07-28T00:00:00.000Z",
    cancellation_reason: null,
    attendees: 3,
    script_status: "has-script",
    script_idea: "Launch episode",
    script_file_name: "script.pdf",
    script_file_url: null,
    script_file_path: null,
    equipment_option: "standard",
    needs_photographer: "yes",
    needs_editing: "no",
    editing_type: null,
    raw_media_delivery: "cloud_download_link",
    custom_cameras: null,
    custom_extra_lighting: false,
    custom_teleprompter: false,
    custom_gimbal: false,
    custom_notes: "Bring product samples",
    base_price: 1000,
    discount_amount: 100,
    total_amount: 900,
    deposit_required: 450,
    amount_paid: 200,
    balance_due: 700,
    booking_statuses: { status_key: "pending" },
    displayMetadata: {
      customerLabel: "Amina Hassan",
      spaceLabel: "Podcast room",
      serviceLabel: "Recording",
      setupLabel: "Standard",
      statusKey: "pending",
      paymentStatusKey: "unpaid",
      bookingInvoiceId: "invoice-1",
      bookingInvoiceNumber: "INV-1",
    },
    booking_invoice: { id: "invoice-1", invoice_number: "INV-1" },
    ...overrides,
  } as ExpandedBookingDetail;
}

describe("buildBookingFieldGroups", () => {
  it("initializes catalog selects with foreign IDs while retaining outdoor semantics", () => {
    const detail = bookingDetail({
      space_type: "studio", space_type_id: "space-id",
      service_type: "video", service_id: "service-id",
      setup_type: "custom", setup_id: "setup-id",
    });
    expect(editableDefaults(detail)).toMatchObject({
      space_type: "space-id", service_type: "service-id", setup_type: "setup-id",
    });
    expect(editableDefaults({ ...detail, space_type: "outdoor" })).toMatchObject({
      space_type: "outdoor",
    });
  });
  it("renders the booking sections used by the details modal", () => {
    const groups = buildBookingFieldGroups(bookingDetail(), {
      space: "Podcast room",
      service: "Recording",
      setup: "Standard",
    });

    expect(groups.map((group) => group.title)).toEqual(
      expect.arrayContaining(["العميل", "الجلسة", "الإنتاج", "التسعير والفاتورة"])
    );
    expect(groups.flatMap((group) => group.fields.map((field) => field.label))).toEqual(
      expect.arrayContaining(["اسم العميل", "رقم الهاتف", "المساحة", "السعر الأساسي", "نسبة الخصم (%)", "الفاتورة"])
    );
    expect(groups.flatMap((group) => group.fields.map((field) => field.label))).not.toContain("customer_id");
  });

  it("does not expose additional booking fields as editable UI", () => {
    const groups = buildBookingFieldGroups(bookingDetail({ future_reference: "hidden" } as Partial<ExpandedBookingDetail>), {
      space: "Podcast room",
      service: "Recording",
      setup: "Standard",
    });

    expect(groups.find((group) => group.title === "إضافي")).toBeUndefined();
    expect(groups.flatMap((group) => group.fields.map((field) => field.key))).not.toContain("future_reference");
  });

  it("shows setup codes and operational add-ons from the saved requirements snapshot", () => {
    const groups = buildBookingFieldGroups(bookingDetail({
      requirements_snapshot: {
        version: 1,
        customer_type: "client",
        confirmation_method: { key: "whatsapp", label: "واتساب" },
        space: { key: "space-1", label: "Podcast room" },
        service: { key: "podcast", label: "بودكاست" },
        setup: { key: "setup-1", label: "Standard", code: "POD-SET-01" },
        session: {
          key: "podcast-duo",
          label: "Podcast Duo (2 كاميرا)",
          detail_lines: ["2 كاميرا", "2 ميك + Mixer"],
          booked_unit_price: 2500,
        },
        photographer_rental: null,
        timing: {
          date: "2026-08-01",
          time_start: "10:00",
          time_end: "12:00",
          duration_hours: 2,
        },
        attendees: 3,
        addons: [
          {
            key: "custom_teleprompter",
            label: "Teleprompter",
            quantity: 1,
            price_keys: ["teleprompter"],
            booked_unit_price: 800,
            booked_total_price: 800,
            billing_mode: "current",
          },
        ],
        notes: "Bring product samples",
        pricing: {
          currency: "EGP",
          package_price_at_booking: 2500,
          estimated_total_at_booking: 3300,
        },
      },
      custom_teleprompter: true,
    } as Partial<ExpandedBookingDetail>), {
      space: "Podcast room",
      service: "Recording",
      setup: "Standard",
    });

    const labels = groups.flatMap((group) => group.fields.map((field) => field.label));
    const values = groups.flatMap((group) => group.fields.map((field) => field.value));

    expect(labels).toContain("كود السيت أب");
    expect(labels).toContain("Teleprompter");
    expect(labels).toContain("استلام الملفات الخام");
    expect(values).toContain("POD-SET-01");
  });
});
