export interface OutdoorLocationSummary {
  space_type?: string | null;
  location_address?: string | null;
  distance_category?: string | null;
  is_indoor_location?: boolean | null;
  has_power_supply?: string | null;
  location_description?: string | null;
}

const DISTANCE_LABELS: Record<string, string> = {
  inside_damietta: "داخل دمياط",
  neighboring_gov: "محافظة مجاورة",
  remote_gov: "محافظة بعيدة",
};

const POWER_LABELS: Record<string, string> = {
  yes: "كهرباء متاحة",
  no: "لا توجد كهرباء",
  unsure: "توفر الكهرباء غير مؤكد",
};

export function formatOutdoorLocation(location: OutdoorLocationSummary): string | null {
  if (location.space_type !== "outdoor") return null;
  const locationType = location.is_indoor_location === null || location.is_indoor_location === undefined
    ? null
    : location.is_indoor_location ? "موقع داخلي" : "موقع خارجي";
  return [
    "تصوير خارجي",
    location.location_address,
    location.distance_category ? DISTANCE_LABELS[location.distance_category] : null,
    locationType,
    location.has_power_supply ? POWER_LABELS[location.has_power_supply] : null,
    location.location_description,
  ].filter(Boolean).join(" — ");
}
