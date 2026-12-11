import { enrichSessionsWithPrices, getSessionOptions } from "@/lib/booking/session-catalog";
import type { PriceConfig } from "@/lib/schemas/price-config.schema";

describe("session-catalog", () => {
  it("returns product packages for cyclorama-like space keys", () => {
    const direct = getSessionOptions("product", "cyclorama");
    const variant = getSessionOptions("product", "main_cyclorama");
    const shorthand = getSessionOptions("product", "cyc_studio");

    for (const sessions of [direct, variant, shorthand]) {
      expect(sessions.map((session) => session.key)).toEqual([
        "product-space-only",
        "product-basic",
        "product-professional",
      ]);
    }
  });

  it("uses the editable price configuration name and price for packages", () => {
    const config: PriceConfig = {
      id: "11111111-1111-4111-8111-111111111111",
      key: "session_video_basic_hourly",
      name_ar: "باقة المحتوى الجديدة",
      name_en: "Renamed content package",
      price_type: "per_hour",
      unit_label_ar: "ساعة",
      unit_label_en: "hour",
      price: 2345,
      currency: "EGP",
      is_active: true,
    };
    const sessions = getSessionOptions("video", "studio");
    expect(enrichSessionsWithPrices(sessions, [config])).toEqual([
      expect.objectContaining({ key: "reels-basic", name: config.name_ar, pricePerHour: 2345 }),
    ]);
    expect(enrichSessionsWithPrices(sessions, [{ ...config, is_active: false }])).toEqual([]);
    expect(enrichSessionsWithPrices(sessions, [])).toEqual([]);
  });
});
