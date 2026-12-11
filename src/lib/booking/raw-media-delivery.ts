export const RAW_MEDIA_DELIVERY_VALUES = [
  "external_hard_drive",
  "flash_drive",
  "cloud_download_link",
] as const;

export type RawMediaDelivery = (typeof RAW_MEDIA_DELIVERY_VALUES)[number];

export const RAW_MEDIA_DELIVERY_OPTIONS: ReadonlyArray<{ value: RawMediaDelivery; label: string }> = [
  { value: "external_hard_drive", label: "هارد ديسك خارجي" },
  { value: "flash_drive", label: "فلاشة" },
  { value: "cloud_download_link", label: "رابط تحميل سحابي" },
];

export function rawMediaDeliveryLabel(delivery: unknown): string {
  return RAW_MEDIA_DELIVERY_OPTIONS.find((option) => option.value === delivery)?.label ?? "-";
}
