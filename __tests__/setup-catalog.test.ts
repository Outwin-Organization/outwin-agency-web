import {
  findSetupByReference,
  getSetupCode,
  getSetupDisplayName,
  setupMatchesSession,
} from "@/lib/booking/setup-catalog";
import { SetupSchema } from "@/lib/schemas/areas/setup.schema";

const setups = [
  {
    id: "7d79d98e-95cb-4b85-9750-1f53f9b2c4c0",
    setup_key: "ST-01",
    setup_name_ar: "Podcast Warm",
    setup_name_en: "Podcast Warm",
    description: null,
    thumbnail_url: "https://example.com/st-01.jpg",
    is_client_visible: true,
    display_order: 1,
    session_keys: ["podcast-solo", "podcast-duo"],
  },
  {
    id: "cb84c31f-36b4-43bd-8759-a617b3fb66d7",
    setup_key: "custom",
    setup_name_ar: "سيت أب مخصص",
    setup_name_en: "Custom Setup",
    description: null,
    thumbnail_url: null,
    is_client_visible: true,
    display_order: 2,
    session_keys: [],
  },
];

describe("setup catalog helpers", () => {
  it("resolves setup by id or code", () => {
    expect(findSetupByReference(setups, "7d79d98e-95cb-4b85-9750-1f53f9b2c4c0")?.setup_key).toBe("ST-01");
    expect(findSetupByReference(setups, "ST-01")?.id).toBe("7d79d98e-95cb-4b85-9750-1f53f9b2c4c0");
  });

  it("accepts local image paths for setup thumbnails", () => {
    expect(SetupSchema.parse({ ...setups[0], thumbnail_url: "/assets/setups/royale.webp" }).thumbnail_url)
      .toBe("/assets/setups/royale.webp");
  });

  it("formats setup display with code", () => {
    expect(getSetupCode(setups, "7d79d98e-95cb-4b85-9750-1f53f9b2c4c0")).toBe("ST-01");
    expect(getSetupDisplayName(setups, "ST-01")).toBe("Podcast Warm (ST-01)");
  });

  it("derives a short meaningful code when the raw setup key is not presentation-friendly", () => {
    expect(getSetupCode(setups, "cb84c31f-36b4-43bd-8759-a617b3fb66d7")).toBe("CS-02");
    expect(findSetupByReference(setups, "CS-02")?.id).toBe("cb84c31f-36b4-43bd-8759-a617b3fb66d7");
    expect(getSetupDisplayName(setups, "custom")).toBe("سيت أب مخصص (CS-02)");
  });

  it("treats empty session bindings as available for all sessions", () => {
    expect(setupMatchesSession(setups[0], "podcast-solo")).toBe(true);
    expect(setupMatchesSession(setups[0], "reels-basic")).toBe(false);
    expect(setupMatchesSession(setups[1], "reels-basic")).toBe(true);
  });
});
