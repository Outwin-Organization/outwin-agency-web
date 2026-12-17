export const BOOKING_SETUP_OPTIONS = [
  { code: "RO-01", name: "Royale", image: "/assets/setups/royale.webp" },
  { code: "SO-02", name: "Solo", image: "/assets/setups/solo.webp" },
  { code: "DI-03", name: "Diva", image: "/assets/setups/diva.webp" },
  { code: "GR-04", name: "Grace", image: "/assets/setups/grace.webp" },
  { code: "AU-05", name: "Aura", image: "/assets/setups/aura.webp" },
  { code: "SM-06", name: "Smart", image: "/assets/setups/smart.webp" },
  { code: "SP-07", name: "Spotlight", image: "/assets/setups/spotlight.webp" },
  { code: "VE-08", name: "Velvet", image: "/assets/setups/velvet.webp" },
  { code: "FL-09", name: "Flash", image: "/assets/setups/flash.webp" },
  { code: "PO-10", name: "Podcast", image: "/assets/setups/podcast.webp" },
  { code: "VI-11", name: "Vibe", image: "/assets/setups/vibe.webp" },
  { code: "CL-12", name: "Clear", image: "/assets/setups/clear.webp" },
  { code: "FO-13", name: "Focus", image: "/assets/setups/focus.webp" },
  { code: "LI-14", name: "Line", image: "/assets/setups/line.webp" },
  { code: "MO-15", name: "Mode", image: "/assets/setups/mode.webp" },
  { code: "SC-16", name: "Scene", image: "/assets/setups/scene.webp" },
  { code: "CH-17", name: "Chroma", image: "/assets/setups/chroma.webp" },
  { code: "CY-18", name: "Cyclorama", image: "/assets/setups/cyclorama.webp" },
] as const;

const LEGACY_SETUP_LABELS: Record<string, string> = {
  "st-01": "Podcast Setup",
  "st-02": "Interview Setup",
  "st-03": "Luxury Lounge Setup",
  "st-04": "Portrait Setup",
  "st-05": "Product Photography",
  "st-06": "Green Screen Setup",
  "st-07": "Flat Lay Setup",
  "st-08": "Multi-Cam Setup",
  "st-09": "Solo Talking Head",
  "st-10": "Brand Content Setup",
};

export function getBookingSetupLabel(reference: string | null | undefined): string | null {
  const value = reference?.trim().toLowerCase();
  if (!value) return null;
  if (value === "custom") return "سيت أب مخصص";

  const setup = BOOKING_SETUP_OPTIONS.find(
    (option) => option.code.toLowerCase() === value || option.name.toLowerCase() === value
  );
  return setup?.name ?? LEGACY_SETUP_LABELS[value] ?? null;
}
