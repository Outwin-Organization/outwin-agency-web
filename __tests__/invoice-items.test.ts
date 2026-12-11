import { generateInvoiceItemsFromBooking } from "@/lib/utils/functions/generate-invoice-items";

describe("invoice items from booking selections", () => {
  it("keeps the package, studio, setup, equipment, and photographer as separate items", () => {
    const items = generateInvoiceItemsFromBooking(
      {
        id: "booking-1",
        space_type: "studio",
        space_name: "الاستوديو",
        setup_type: "ST-01",
        setup_name: "Podcast Warm",
        service_type: "video",
        session_key: "reels-basic",
        session_price: 1500,
        hours_count: 2,
        equipment_option: "space-with-equipment",
        needs_photographer: "yes",
        photographer_equipments: ["podcast_mic"],
        needs_editing: "no",
      },
      [],
    );

    expect(items.map((item) => item.description)).toEqual([
      "جلسة أساسية — الاستوديو — Podcast Warm",
      "إنتاج فيديو",
      "الاستوديو",
      "Podcast Warm",
      "المساحة + المعدات",
      "مصور من الاستوديو",
      "معدات إضافية: ميكروفون إضافي",
    ]);
    expect(items[0]).toMatchObject({
      quantity: 2,
      unit_price_at_time: 1500,
      total_price: 3000,
      itemDescription: expect.stringContaining("1 كاميرا + Prime Lens"),
    });
  });
});
