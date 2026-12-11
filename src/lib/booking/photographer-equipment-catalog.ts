import type { PriceConfig } from "@/lib/schemas/price-config.schema";

export type PhotographerEquipmentId =
  | "gimbal_slider"
  | "teleprompter"
  | "podcast_mic"
  | "rgb_lighting"
  | "custom_decoration";

export type PhotographerEquipmentDefinition = {
  id: PhotographerEquipmentId;
  label: string;
  priceKey: string;
};

export const PHOTOGRAPHER_EQUIPMENT_CATALOG: PhotographerEquipmentDefinition[] = [
  {
    id: "gimbal_slider",
    label: "Gimbal / Slider",
    priceKey: "gimbal_slider_session",
  },
  {
    id: "teleprompter",
    label: "Teleprompter",
    priceKey: "teleprompter_session",
  },
  {
    id: "podcast_mic",
    label: "ميكروفون إضافي (Podcast Mic)",
    priceKey: "podcast_mic",
  },
  {
    id: "rgb_lighting",
    label: "إضاءة RGB إضافية",
    priceKey: "rgb_lighting",
  },
  {
    id: "custom_decoration",
    label: "ديكور مخصص",
    priceKey: "custom_decoration",
  },
];

export function photographerEquipmentDefinition(
  id: string | null | undefined
): PhotographerEquipmentDefinition | null {
  if (!id) return null;
  return PHOTOGRAPHER_EQUIPMENT_CATALOG.find((item) => item.id === id) ?? null;
}

function activeConfig(configs: PriceConfig[], key: string): PriceConfig | null {
  return configs.find((config) => config.key === key && (config.is_active ?? true)) ?? null;
}

function formatUnitLabel(unitLabel: string | null | undefined): string {
  const trimmed = unitLabel?.trim();
  if (!trimmed) return "جلسة";
  return trimmed.replace(/^سعر\//, "");
}

export function photographerEquipmentPriceLabel(
  configs: PriceConfig[],
  item: Pick<PhotographerEquipmentDefinition, "priceKey">
): string | null {
  const config = activeConfig(configs, item.priceKey);
  if (!config) return null;

  const amount = Number(config.price);
  if (!Number.isFinite(amount) || amount < 0) return null;

  return `${amount.toLocaleString("ar-EG")} ج / ${formatUnitLabel(config.unit_label_ar)}`;
}

export function photographerEquipmentLabels(
  selected: string[] | null | undefined,
  configs: PriceConfig[] = []
): string[] {
  if (!Array.isArray(selected) || selected.length === 0) return [];

  return selected.map((equipmentId) => {
    const definition = photographerEquipmentDefinition(equipmentId);
    const config = definition ? activeConfig(configs, definition.priceKey) : null;
    return config?.name_ar ?? definition?.label ?? equipmentId.replace(/[_-]+/g, " ");
  });
}
