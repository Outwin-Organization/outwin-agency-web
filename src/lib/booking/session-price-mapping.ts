/**
 * Session to Price Config Key Mapping
 * Maps session catalog keys to price_config table keys
 */

export const SESSION_PRICE_KEY_MAP: Record<string, string> = {
  // Video/Reels Sessions
  "reels-space-only": "session_video_space_only_hourly",
  "reels-basic": "session_video_basic_hourly",
  "reels-professional": "session_video_professional_hourly",

  // Podcast Sessions
  "podcast-solo": "session_podcast_solo_hourly",
  "podcast-duo": "session_podcast_duo_hourly",
  "podcast-pro": "session_podcast_pro_hourly",

  // Product Photography Sessions
  "product-space-only": "session_product_space_only_hourly",
  "product-basic": "session_product_basic_hourly",
  "product-professional": "session_product_professional_hourly",

  // Interview Sessions
  "interview-basic": "session_interview_basic_hourly",
  "interview-professional": "session_interview_professional_hourly",

  // Commercial/Brand Sessions
  "commercial-professional": "session_brand_professional_hourly",
  "commercial-custom": "session_brand_premium_hourly", // Fallback for custom

  // Outdoor Sessions
  "outdoor-basic": "session_outdoor_basic_hourly",
  "outdoor-professional": "session_outdoor_professional_hourly",
};

/**
 * Get price config key for a session
 */
export function getSessionPriceConfigKey(sessionKey: string): string | null {
  return SESSION_PRICE_KEY_MAP[sessionKey] || null;
}

/**
 * Photographer rental price keys
 */
export const PHOTOGRAPHER_PRICE_KEYS = {
  studio_space_only: "studio_space_only_hourly",
  studio_space_and_equipment: "studio_space_and_equipment_hourly",
  cyc_space_only: "cyc_space_only_hourly",
  cyc_space_and_equipment: "cyc_space_and_equipment_hourly",
} as const;

/**
 * Get photographer rental price key
 */
export function getPhotographerPriceKey(
  spaceType: string,
  rentalType: "space_only" | "space_and_equipment"
): string | null {
  const normalized = spaceType.toLowerCase();

  // Normalize space type to match price_config keys
  let spacePrefix = "studio";

  if (normalized.includes("cyc") || normalized.includes("cyclorama") || normalized.includes("sycolorama")) {
    spacePrefix = "cyc";
  } else if (normalized.includes("main") || normalized.includes("studio")) {
    spacePrefix = "studio";
  }

  const key = `${spacePrefix}_${rentalType}` as keyof typeof PHOTOGRAPHER_PRICE_KEYS;
  return PHOTOGRAPHER_PRICE_KEYS[key] || null;
}
