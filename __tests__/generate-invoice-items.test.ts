import { PriceConfig } from "@/lib/schemas/price-config.schema";
import {
  BookingData,
  generateInvoiceItemsFromBooking,
  generateInvoiceItemsWithMetadataFromBooking,
} from "@/lib/utils/functions/generate-invoice-items";

const config = (key: string, price: number, is_active = true): PriceConfig => ({
  key,
  name_ar: key,
  name_en: key,
  price_type: "per_unit",
  unit_label_ar: "unit",
  unit_label_en: "unit",
  price,
  currency: "EGP",
  is_active,
});

const mockPriceConfigs: PriceConfig[] = [
  config("space_setuptype_hourly", 500), config("teleprompter_session", 300),
  config("extra_camera_session", 400), config("service_script_writing", 600),
  config("editing_full_video", 1000), config("inactive_item", 999, false),
];

describe("generateInvoiceItemsFromBooking", () => {
  test("creates a distinct row with captured units for every selected option and fee", () => {
    const configs = [
      { ...config("studio_standard_hourly", 950), name_ar: "حجز الاستوديو", unit_label_ar: "ساعة", price_type: "per_hour" as const },
      { ...config("extra_camera_session", 150), name_ar: "كاميرا إضافية", unit_label_ar: "كاميرا" },
      { ...config("teleprompter_session", 200), name_ar: "تلقين نص", unit_label_ar: "جلسة" },
      { ...config("gimbal_slider_session", 250), name_ar: "جيمبال", unit_label_ar: "جلسة" },
      { ...config("script_review", 150), name_ar: "مراجعة سكريبت", unit_label_ar: "مراجعة" },
      { ...config("editing_podcast_full", 1500), name_ar: "مونتاج بودكاست", unit_label_ar: "حلقة" },
      { ...config("no_portfolio_fee_percentage", 20), name_ar: "رسوم الخصوصية", unit_label_ar: "رسوم", price_type: "percentage" as const },
    ];

    const items = generateInvoiceItemsFromBooking({
      id: "granular",
      space_type: "studio",
      setup_type: "standard",
      space_name: "الاستوديو الرئيسي",
      setup_name: "التجهيز القياسي",
      hours_count: 2,
      custom_cameras: 2,
      custom_teleprompter: true,
      custom_gimbal: true,
      script_status: "review",
      needs_editing: true,
      editing_type: "podcast-ep",
      editing_count: 2,
      no_portfolio_fee: true,
    }, configs);

    expect(items.map((item) => item.price_config_key)).toEqual([
      "studio_standard_hourly",
      "space",
      "setup",
      "teleprompter_session",
      "gimbal_slider_session",
      "extra_camera_session",
      "script_review",
      "editing_podcast_full",
      "no_portfolio_fee_percentage",
    ]);
    expect(items[0]).toMatchObject({
      quantity: 2,
      unit: "خدمة",
      total_price: 1900,
    });
    expect(items[5]).toMatchObject({ description: "كاميرا إضافية", unit: "سعر/كاميرا/جلسة", quantity: 2, unit_price_at_time: 150 });
    expect(items[7]).toMatchObject({ unit: "سعر/حلقة", quantity: 2, total_price: 3000 });
    expect(items[8]).toMatchObject({ unit: "نسبة من الإجمالي", quantity: 1, unit_price_at_time: 20, total_price: 1160 });
    expect(items.reduce((total, item) => total + item.total_price, 0)).toBe(6960);
  });

  test("uses the active production keys for studio, cyc, and editing prices", () => {
    const productionConfigs = [
      config("studio_pro_hourly", 1200),
      config("cyc_standard_hourly", 800),
      config("editing_reel_basic", 300),
      config("editing_video_full", 700),
      config("editing_podcast_full", 1500),
    ];

    expect(generateInvoiceItemsFromBooking({
      id: "studio",
      space_type: "main",
      setup_type: "pro",
      hours_count: 2,
      needs_editing: true,
      editing_type: "full-video",
    }, productionConfigs)).toEqual(expect.arrayContaining([
      expect.objectContaining({ price_config_key: "studio_pro_hourly", total_price: 2400 }),
      expect.objectContaining({ price_config_key: "editing_video_full", total_price: 700 }),
    ]));

    expect(generateInvoiceItemsFromBooking({
      id: "cyc",
      space_type: "cyclorama",
      setup_type: "standard",
      hours_count: 1,
    }, productionConfigs)[0]).toMatchObject({
      price_config_key: "cyc_standard_hourly",
      total_price: 800,
    });
  });

  test("prefers the exact setup key regardless of database row order", () => {
    const items = generateInvoiceItemsFromBooking({
      id: "ordered",
      space_type: "studio",
      setup_type: "elite",
      hours_count: 1,
    }, [config("base_hourly_rate", 100), config("studio_elite_hourly", 1500)]);

    expect(items[0]).toMatchObject({ price_config_key: "studio_elite_hourly", total_price: 1500 });
  });

  test("includes overtime and excludes every unselected optional catalog item", () => {
    const items = generateInvoiceItemsFromBooking({
      id: "selected-only",
      space_type: "studio",
      setup_type: "basic",
      hours_count: 1,
      overtime_hours: 1.5,
      custom_cameras: 0,
      custom_teleprompter: false,
      custom_gimbal: false,
      needs_editing: false,
      no_portfolio_fee: false,
    }, [
      config("studio_basic_hourly", 750),
      config("overtime_hourly", 500),
      config("teleprompter_session", 200),
      config("extra_camera_session", 150),
      config("editing_reel_basic", 300),
    ]);

    expect(items).toHaveLength(4);
    expect(items.map((item) => item.price_config_key)).toEqual(["studio_basic_hourly", "space", "setup", "overtime_hourly"]);
    expect(items[3]).toMatchObject({ unit: "سعر/ساعة", quantity: 1.5, total_price: 750 });
  });

  test("keeps missing snapshot add-ons visible without billing and raises pricing review", () => {
    const result = generateInvoiceItemsWithMetadataFromBooking({
      id: "snapshot-review",
      requirements_snapshot: {
        version: 1,
        customer_type: "client",
        confirmation_method: { key: "whatsapp", label: "واتساب" },
        space: { key: "main", label: "الاستوديو الرئيسي" },
        service: { key: "podcast", label: "بودكاست" },
        setup: { key: "podcast_warm", label: "Podcast Warm", code: "ST-09" },
        session: {
          key: "podcast-duo",
          label: "Podcast Duo",
          detail_lines: ["2 كاميرا", "2 ميك + Mixer"],
          booked_unit_price: 2500,
        },
        photographer_rental: null,
        timing: { date: null, time_start: "13:00", time_end: "15:00", duration_hours: 2 },
        attendees: null,
        addons: [
          {
            key: "teleprompter",
            label: "Teleprompter",
            quantity: 1,
            price_keys: ["teleprompter_session", "addon_teleprompter"],
            booked_unit_price: 800,
            booked_total_price: 800,
            billing_mode: "current",
          },
          {
            key: "notes",
            label: "ملاحظات تنفيذية",
            quantity: 1,
            price_keys: [],
            booked_unit_price: null,
            booked_total_price: null,
            billing_mode: "booked",
          },
        ],
        notes: null,
        pricing: {
          currency: "EGP",
          package_price_at_booking: 2500,
          estimated_total_at_booking: 3300,
        },
      },
    }, [config("teleprompter_session_disabled", 999, false)]);

    expect(result.pricingReviewRequired).toBe(true);
    expect(result.pricingReviewReason).toContain("Teleprompter");
    expect(result.items).toEqual(expect.arrayContaining([
      expect.objectContaining({
        price_config_key: "podcast-duo",
        quantity: 2,
        unit_price_at_time: 2500,
        total_price: 5000,
      }),
      expect.objectContaining({
        price_config_key: "teleprompter",
        description: "Teleprompter",
        unit: "ضمن المتطلبات",
        unit_price_at_time: 0,
        total_price: 0,
      }),
      expect.objectContaining({
        price_config_key: "notes",
        description: "ملاحظات تنفيذية",
        unit: "ضمن المتطلبات",
        total_price: 0,
      }),
    ]));
    expect(result.items.find((item) => item.price_config_key === "teleprompter_session")).toBeUndefined();
    expect(result.items.find((item) => item.price_config_key === "addon_teleprompter")).toBeUndefined();
  });

  test("يقوم بتحويل قيم need-help و full-video وعدد الكاميرات 4+ بشكل صحيح", () => {
    const booking: BookingData = {
      id: "b1",
      hours_count: "2.00",
      custom_teleprompter: true,
      custom_cameras: "4+",
      script_status: "need-help",
      needs_editing: "yes",
      editing_type: "full-video",
    };

    const items = generateInvoiceItemsFromBooking(booking, mockPriceConfigs);

    expect(items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ price_config_key: "space_setuptype_hourly", quantity: 2, total_price: 1000 }),
        expect.objectContaining({ price_config_key: "teleprompter_session", quantity: 1, total_price: 300 }),
        expect.objectContaining({ price_config_key: "extra_camera_session", quantity: 4, total_price: 1600 }),
        expect.objectContaining({ price_config_key: "service_script_writing", quantity: 1, total_price: 600 }),
        expect.objectContaining({ price_config_key: "editing_full_video", quantity: 1, total_price: 1000 }),
      ])
    );
  });

  test("يتجاهل الأسعار غير المفعّلة is_active = false", () => {
    const booking: BookingData = { id: "b2", hours_count: "1" };
    const items = generateInvoiceItemsFromBooking(booking, mockPriceConfigs);

    const inactiveItem = items.find((i) => i.price_config_key === "inactive_item");
    expect(inactiveItem).toBeUndefined();
  });

  test("resolves Arabic studio names and calculates hours from the booking time range", () => {
    const booking: BookingData = {
      id: "b3",
      space_type: "الاستوديو الرئيسي",
      service_type: "product",
      setup_type: "custom",
      time_slot_start: "08:00",
      time_slot_end: "12:00",
    };

    const items = generateInvoiceItemsFromBooking(booking, [config("base_hourly_rate", 750)]);

    expect(items).toEqual(expect.arrayContaining([
      expect.objectContaining({ price_config_key: "base_hourly_rate", quantity: 4, total_price: 3000 }),
    ]));
  });

  test("rejects invoice generation when the active base price is missing", () => {
    expect(() => generateInvoiceItemsFromBooking({
      id: "b4",
      space_type: "main_studio",
      hours_count: 2,
      total_price: 1200,
    } as BookingData, [])).toThrow("Missing active price config: studio_basic_hourly");
  });

  test("rejects UUID-only bookings until their dynamic keys are resolved", () => {
    expect(() => generateInvoiceItemsFromBooking({
      id: "b5",
      space_type: "73eb17e4-d69a-40cc-a976-eb34685a30a5",
      hours_count: 2,
    }, [])).toThrow("Missing active price config");
  });

  test("uses central price configs for photographer rental equipment", () => {
    const items = generateInvoiceItemsFromBooking({
      id: "photographer-booking",
      booking_customer_type: "photographer",
      photographer_rental_type: "space_and_equipment",
      photographer_equipments: ["teleprompter", "gimbal_slider", "rgb_lighting"],
      space_type: "studio",
      setup_type: "space_and_equipment",
      service_type: "photographer_rental",
      hours_count: 2,
    }, [
      config("studio_space_and_equipment_hourly", 900),
      config("teleprompter_session", 800),
      config("gimbal_slider_session", 250),
      config("rgb_lighting", 200),
    ]);

    expect(items).toEqual(expect.arrayContaining([
      expect.objectContaining({ price_config_key: "studio_space_and_equipment_hourly", total_price: 1800 }),
      expect.objectContaining({ price_config_key: "teleprompter_session", total_price: 800 }),
      expect.objectContaining({ price_config_key: "gimbal_slider_session", total_price: 250 }),
      expect.objectContaining({ price_config_key: "rgb_lighting", total_price: 200 }),
    ]));
  });
});
