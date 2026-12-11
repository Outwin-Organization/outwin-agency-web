/**
 * features/clients/data/clients.js
 * ─────────────────────────────────────────────────────────
 * Single source of truth for client logos.
 *
 * HOW TO ADD A NEW CLIENT
 * 1. Drop the logo file into /public/Clients/ (e.g. "Asset 100.png").
 * 2. Add its asset number to CLIENT_ASSET_NUMBERS below.
 * 3. Assign a category from CLIENT_CATEGORIES if desired.
 *    → Both the homepage marquee and the /clients grid update automatically.
 * ─────────────────────────────────────────────────────────
 */

/** All available filter categories for the /clients page. */
export const CLIENT_CATEGORIES = [
  "All",
  "Corporates",
  "Restaurants",
  "Real Estates",
  "Fashion & Retail",
  "Technology",
  "Healthcare",
  "Education",
];

/**
 * Asset numbers that map directly to files in /public/Clients/.
 * File name pattern: "Asset {n}.png"
 *
 * Add or remove numbers here to add/remove clients everywhere.
 */
export const CLIENT_ASSET_NUMBERS = [
  // Assets 4 – 27
  ...Array.from({ length: 24 }, (_, i) => 4 + i),
  // Assets 60 – 99
  ...Array.from({ length: 40 }, (_, i) => 60 + i),
];

/** Internal categories (without "All") used when auto-assigning. */
const _categories = CLIENT_CATEGORIES.slice(1);

/**
 * Full client list with id, name, logo path, and category.
 * Category is deterministically derived from the asset number so the
 * assignment is stable across hot-reloads.
 */
export const ALL_CLIENTS = CLIENT_ASSET_NUMBERS.map((assetNumber, index) => ({
  id: `client-asset-${assetNumber}`,
  name: `Client ${index + 1}`,
  logo: `/Clients/Asset ${assetNumber}.png`,
  /** Stable pseudo-random category based on asset number. */
  category: _categories[assetNumber % _categories.length],
}));

/**
 * Flat list of { name, src } objects used by the homepage marquee strip.
 * Same source — no duplication.
 */
export const CLIENT_LOGOS_FOR_MARQUEE = CLIENT_ASSET_NUMBERS.map(
  (assetNumber, index) => ({
    name: `Client ${index + 1}`,
    src: `/Clients/Asset ${assetNumber}.png`,
  })
);

/**
 * Filter helpers
 */

/** Returns ALL_CLIENTS filtered to a specific category, or all if "All". */
export function getClientsByCategory(category = "All") {
  if (category === "All") return ALL_CLIENTS;
  return ALL_CLIENTS.filter((c) => c.category === category);
}

/** Total client count (useful for stats displays). */
export const TOTAL_CLIENT_COUNT = ALL_CLIENTS.length;
