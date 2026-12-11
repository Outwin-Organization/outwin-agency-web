import type { PriceConfig } from "@/lib/schemas/price-config.schema";

export type CustomSetupAddonField =
  | "custom_podcast_mic"
  | "custom_extra_lighting"
  | "custom_teleprompter"
  | "custom_gimbal"
  | "custom_decoration";

export type CustomSetupAddonDefinition = {
  field: CustomSetupAddonField;
  label: string;
  priceKey: string;
};

export const CUSTOM_SETUP_ADDONS: CustomSetupAddonDefinition[] = [
  {
    field: "custom_podcast_mic",
    label: "ميكروفون إضافي (Podcast Mic)",
    priceKey: "podcast_mic",
  },
  {
    field: "custom_extra_lighting",
    label: "إضاءة إضافية (RGB Lighting)",
    priceKey: "rgb_lighting",
  },
  {
    field: "custom_teleprompter",
    label: "ملقن النص (Teleprompter)",
    priceKey: "teleprompter_session",
  },
  {
    field: "custom_gimbal",
    label: "معدات حركة (Gimbal / Slider)",
    priceKey: "gimbal_slider_session",
  },
  {
    field: "custom_decoration",
    label: "ديكور مخصص",
    priceKey: "custom_decoration",
  },
];

function activeConfig(configs: PriceConfig[], key: string): PriceConfig | null {
  return configs.find((config) => config.key === key && (config.is_active ?? true)) ?? null;
}

function formatUnitLabel(unitLabel: string | null | undefined): string {
  const trimmed = unitLabel?.trim();
  if (!trimmed) return "جلسة";
  return trimmed.replace(/^سعر\//, "");
}

export function customSetupAddonPriceLabel(
  configs: PriceConfig[],
  addon: Pick<CustomSetupAddonDefinition, "priceKey">
): string | null {
  const config = activeConfig(configs, addon.priceKey);
  if (!config) return null;

  const amount = Number(config.price);
  if (!Number.isFinite(amount) || amount < 0) return null;

  return `${amount.toLocaleString("ar-EG")} ج / ${formatUnitLabel(config.unit_label_ar)}`;
}
