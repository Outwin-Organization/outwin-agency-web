import type { PriceConfig } from "@/lib/schemas/price-config.schema";
import { getSessionPriceConfigKey, getPhotographerPriceKey } from "./session-price-mapping";

export type SessionOption = {
  key: string;
  name: string;
  pricePerHour: number;
  description: string;
  features: string[];
  serviceKeys: string[];
  spaceKeys: string[];
  priceLabel?: string;
  priceUnitLabel?: string;
  priceConfigKey?: string; // Added: link to price_config key
};

const STUDIO_AND_CYCLORAMA = ["studio", "main_studio", "main", "cyclorama", "cyc", "sycolorama"];
const CYCLORAMA_ONLY = ["cyclorama", "cyc", "sycolorama"];
const SERVICE_KEY_ALIASES: Record<string, string> = {
  reels: "video",
  social: "video",
  social_media: "video",
  podcast_show: "podcast",
  products: "product",
  product_photography: "product",
  photography_products: "product",
  interviews: "interview",
  talk_show: "interview",
  commercial: "brand",
  commercial_ad: "brand",
  tvc: "brand",
};

export function normalizeServiceReference(serviceKey: string | null | undefined): string {
  const normalized = String(serviceKey ?? "").trim().toLowerCase().replace(/[\s-]+/g, "_");
  return SERVICE_KEY_ALIASES[normalized] ?? normalized;
}

function normalizeSpaceReference(spaceKey: string | null | undefined): string {
  return String(spaceKey ?? "").trim().toLowerCase().replace(/[\s-]+/g, "_");
}

function isCycloramaSpace(spaceKey: string): boolean {
  const normalized = normalizeSpaceReference(spaceKey);
  return normalized.includes("cyclorama")
    || normalized.includes("colorama")
    || normalized.startsWith("cyc")
    || normalized.includes("_cyc")
    || normalized.includes("cyc_");
}

function isStudioSpace(spaceKey: string): boolean {
  const normalized = normalizeSpaceReference(spaceKey);
  return normalized === "studio"
    || normalized === "main"
    || normalized === "main_studio"
    || normalized.includes("studio");
}

function sessionSupportsSpace(session: SessionOption, selectedSpaceKey: string): boolean {
  const normalizedSelected = normalizeSpaceReference(selectedSpaceKey);
  if (!normalizedSelected) return false;

  return session.spaceKeys.some((spaceKey) => {
    const normalizedSessionSpace = normalizeSpaceReference(spaceKey);

    if (normalizedSessionSpace === normalizedSelected) return true;
    if (isCycloramaSpace(normalizedSessionSpace) && isCycloramaSpace(normalizedSelected)) return true;
    if (isStudioSpace(normalizedSessionSpace) && isStudioSpace(normalizedSelected)) return true;

    return false;
  });
}

/**
 * Base session catalog with fallback prices
 * Prices are loaded from price_config at runtime via enrichSessionsWithPrices()
 */
export const SESSION_CATALOG: SessionOption[] = [
  {
    key: "reels-space-only",
    name: "مساحة فقط (Space Only)",
    pricePerHour: 800, // Fallback price
    description: "مناسب لمن معه مصوره الخاص",
    features: [
      "بدون كاميرات أو ميكات",
      "بدون كريو",
      "إضاءة أساسية",
      "متاح في الاستوديو الرئيسي والسايكلوراما",
    ],
    serviceKeys: ["video"],
    spaceKeys: STUDIO_AND_CYCLORAMA,
  },
  {
    key: "reels-basic",
    name: "جلسة أساسية",
    pricePerHour: 1500,
    description: "مناسب لريلز، كورسات، ومحتوى السوشيال",
    features: [
      "1 كاميرا + Prime Lens",
      "1 ميك + Zoom H6",
      "مصور (Videographer)",
      "Lighting Setup كامل",
      "Unlimited Raw Files",
    ],
    serviceKeys: ["video"],
    spaceKeys: STUDIO_AND_CYCLORAMA,
  },
  {
    key: "reels-professional",
    name: "جلسة احترافية",
    pricePerHour: 2000,
    description: "مناسب لمحتوى براند، لوك بوك، وإنتاج سوشيال أعلى",
    features: [
      "2 كاميرا + Prime Lenses",
      "2 ميك + Zoom H6",
      "مصور + مساعد Setup",
      "Lighting Setup احترافي",
      "Unlimited Raw Files",
    ],
    serviceKeys: ["video"],
    spaceKeys: STUDIO_AND_CYCLORAMA,
  },
  {
    key: "podcast-solo",
    name: "Podcast Solo (2 كاميرا)",
    pricePerHour: 2000,
    description: "مناسب لمحاور واحد",
    features: [
      "2 كاميرا",
      "2 ميك Condenser",
      "مصور متخصص",
      "Podcast Lighting",
      "Unlimited Raw Files",
    ],
    serviceKeys: ["podcast"],
    spaceKeys: STUDIO_AND_CYCLORAMA,
  },
  {
    key: "podcast-duo",
    name: "Podcast Duo (2 كاميرا)",
    pricePerHour: 2500,
    description: "بودكاست حواري (اتنين)",
    features: [
      "2 كاميرا",
      "2 ميك + Mixer",
      "مصور + مساعد صوت",
      "Podcast Lighting",
      "Unlimited Raw Files",
    ],
    serviceKeys: ["podcast"],
    spaceKeys: STUDIO_AND_CYCLORAMA,
  },
  {
    key: "podcast-pro",
    name: "Podcast Pro (3 كاميرا)",
    pricePerHour: 3000,
    description: "Talk Show / برنامج حواري",
    features: [
      "3 كاميرا",
      "3 ميك + Mixer احترافي",
      "كريو كامل (مصور + صوت + مساعد)",
      "Multi-Point Professional Lighting",
      "Unlimited Raw Files",
    ],
    serviceKeys: ["podcast", "interview"],
    spaceKeys: STUDIO_AND_CYCLORAMA,
  },
  {
    key: "product-space-only",
    name: "مساحة فقط (Space Only)",
    pricePerHour: 800,
    description: "مناسب لمن معه مصوره الخاص",
    features: [
      "بدون كاميرات أو كريو",
      "سايكلوراما بيضاء",
      "مناسب للتصوير الذاتي أو مع فريقك",
    ],
    serviceKeys: ["product"],
    spaceKeys: CYCLORAMA_ONLY,
  },
  {
    key: "product-basic",
    name: "جلسة منتجات أساسية",
    pricePerHour: 1500,
    description: "مناسب لـ E-commerce وسوشيال ميديا",
    features: [
      "1 كاميرا + Prime Lens",
      "مصور متخصص بالمنتجات",
      "Soft Box Lighting للمنتجات",
      "سايكلوراما بيضاء أو ملونة",
      "Unlimited Raw Files",
    ],
    serviceKeys: ["product"],
    spaceKeys: CYCLORAMA_ONLY,
  },
  {
    key: "product-professional",
    name: "جلسة منتجات احترافية",
    pricePerHour: 2000,
    description: "مناسب لكتالوج براند وحملات إعلانية",
    features: [
      "2 كاميرا + Macro Lens",
      "مصور + مساعد إضاءة",
      "Multi-Point Studio Lighting",
      "سايكلوراما + خلفيات متعددة",
      "Unlimited Raw Files",
    ],
    serviceKeys: ["product"],
    spaceKeys: CYCLORAMA_ONLY,
  },
  {
    key: "interview-basic",
    name: "جلسة أساسية",
    pricePerHour: 1500,
    description: "مناسب لمقابلة فردية و Talking Head",
    features: [
      "1 كاميرا + Prime Lens",
      "1 ميك + Zoom H6",
      "مصور (Videographer)",
      "Lighting كامل",
      "Unlimited Raw Files",
    ],
    serviceKeys: ["interview"],
    spaceKeys: STUDIO_AND_CYCLORAMA,
  },
  {
    key: "interview-professional",
    name: "جلسة احترافية",
    pricePerHour: 2000,
    description: "مناسب لمقابلة ثنائية أو لايف حواري",
    features: [
      "2 كاميرا + Prime Lenses",
      "2 ميك + Zoom H6",
      "مصور + مساعد",
      "Lighting احترافي",
      "Unlimited Raw Files",
    ],
    serviceKeys: ["interview"],
    spaceKeys: STUDIO_AND_CYCLORAMA,
  },
  {
    key: "commercial-professional",
    name: "جلسة احترافية",
    pricePerHour: 2000,
    description: "مناسب لإعلان منتج أو Brand Film",
    features: [
      "2 كاميرا + Prime Lenses",
      "2 ميك + Zoom H6",
      "مصور + مساعد Setup",
      "Lighting احترافي",
      "Unlimited Raw Files",
    ],
    serviceKeys: ["brand"],
    spaceKeys: STUDIO_AND_CYCLORAMA,
  },
  {
    key: "commercial-custom",
    name: "Custom Package",
    pricePerHour: 0,
    priceLabel: "يُحدَّد حسب المتطلبات",
    priceUnitLabel: "بعد اجتماع مع فريقنا",
    description: "مناسب لإنتاج إعلاني متكامل و TVC",
    features: [
      "حسب الطلب (3-4 كاميرا)",
      "حسب الطلب في الصوت والتجهيز",
      "كريو كامل + مدير إنتاج",
      "Cinematic Lighting Setup",
      "Unlimited Raw Files",
    ],
    serviceKeys: ["brand"],
    spaceKeys: STUDIO_AND_CYCLORAMA,
  },
  // ============================================================
  // OUTDOOR PHOTOGRAPHY SESSIONS
  // ============================================================
  {
    key: "outdoor-basic",
    name: "جلسة تصوير خارجي أساسية",
    pricePerHour: 2000,
    description: "مناسب للتصوير الخارجي في مواقع قريبة",
    features: [
      "1 كاميرا احترافية",
      "مصور محترف",
      "إضاءة محمولة أساسية",
      "Raw Files",
    ],
    serviceKeys: ["video", "reels", "interview"],
    spaceKeys: ["outdoor"],
  },
  {
    key: "outdoor-professional",
    name: "جلسة تصوير خارجي احترافية",
    pricePerHour: 2500,
    description: "مناسب للتصوير الخارجي الاحترافي",
    features: [
      "2 كاميرا احترافية",
      "مصور + مساعد",
      "إضاءة محمولة احترافية",
      "معدات صوت",
      "Unlimited Raw Files",
    ],
    serviceKeys: ["video", "reels", "interview", "brand"],
    spaceKeys: ["outdoor"],
  },
];

function normalizedSessionKey(key: string | null | undefined): string | null {
  return typeof key === "string" && key.trim() ? key.trim() : null;
}

export function findSessionOptionByKey(key: string | null | undefined): SessionOption | null {
  const normalizedKey = normalizedSessionKey(key);
  if (!normalizedKey) return null;
  return SESSION_CATALOG.find((session) => session.key === normalizedKey) ?? null;
}

export function getSessionName(key: string | null | undefined): string | null {
  return findSessionOptionByKey(key)?.name ?? normalizedSessionKey(key);
}

export function getSessionDetailLines(key: string | null | undefined): string[] {
  const session = findSessionOptionByKey(key);
  if (!session) return [];
  return [session.description, ...session.features].filter(Boolean);
}

export function getSessionOptions(serviceKey: string, spaceKey: string): SessionOption[] {
  const normalizedService = normalizeServiceReference(serviceKey);
  const normalizedSpace = normalizeSpaceReference(spaceKey);
  return SESSION_CATALOG.filter(
    (session) =>
      session.serviceKeys.includes(normalizedService) &&
      sessionSupportsSpace(session, normalizedSpace)
  );
}

export function getSessionOption(key: string, serviceKey: string, spaceKey: string): SessionOption | null {
  return getSessionOptions(serviceKey, spaceKey).find((session) => session.key === key) ?? null;
}

/**
 * Enrich sessions with prices from price_config
 * Call this on the server-side to populate real-time prices
 */
export function enrichSessionsWithPrices(
  sessions: SessionOption[],
  priceConfigs: PriceConfig[]
): SessionOption[] {
  return sessions.flatMap((session) => {
    const priceKey = getSessionPriceConfigKey(session.key);
    if (!priceKey) return [];

    const config = priceConfigs.find((c) => c.key === priceKey && c.is_active);
    if (!config) return [];

    return {
      ...session,
      name: config.name_ar,
      pricePerHour: Number(config.price),
      priceConfigKey: config.key,
    };
  });
}

/**
 * Get photographer rental price from price_config
 */
export function getPhotographerRentalPrice(
  spaceType: string,
  rentalType: "space_only" | "space_and_equipment",
  priceConfigs: PriceConfig[]
): number {
  const priceKey = getPhotographerPriceKey(spaceType, rentalType);
  if (!priceKey) return 0;

  const config = priceConfigs.find((c) => c.key === priceKey);
  return config ? Number(config.price) : 0;
}
