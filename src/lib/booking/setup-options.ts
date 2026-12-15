export const BOOKING_SETUP_OPTIONS = [
  { code: "ST-01", name: "Podcast Setup" },
  { code: "ST-02", name: "Interview Setup" },
  { code: "ST-03", name: "Luxury Lounge Setup" },
  { code: "ST-04", name: "Portrait Setup" },
  { code: "ST-05", name: "Product Photography" },
  { code: "ST-06", name: "Green Screen Setup" },
  { code: "ST-07", name: "Flat Lay Setup" },
  { code: "ST-08", name: "Multi-Cam Setup" },
  { code: "ST-09", name: "Solo Talking Head" },
  { code: "ST-10", name: "Brand Content Setup" },
] as const;

export function getBookingSetupLabel(reference: string | null | undefined): string | null {
  const value = reference?.trim().toLowerCase();
  if (!value) return null;
  if (value === "custom") return "سيت أب مخصص";

  const setup = BOOKING_SETUP_OPTIONS.find(
    (option) => option.code.toLowerCase() === value || option.name.toLowerCase() === value
  );
  return setup?.name ?? null;
}
