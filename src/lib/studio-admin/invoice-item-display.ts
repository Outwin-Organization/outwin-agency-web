import type { InvoiceDetail } from "@/features/studio-admin/hooks/useInvoice";

type InvoiceItem = InvoiceDetail["items"][number];

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function formatSpaceDisplay(space: string | null | undefined): string {
  if (!space) return "استوديو";
  const trimmed = space.trim();
  const key = trimmed.toLowerCase();
  // Only translate legacy machine keys. A catalog display name must survive renaming.
  if (key === "outdoor") return "تصوير خارجي";
  if (["cyclorama", "cyc", "main_cyclorama", "sycolorama", "space-2"].includes(key)) {
    return "سيكلوراما";
  }
  if (["studio", "main", "main_studio"].includes(key) || UUID_REGEX.test(trimmed)) {
    return "استوديو";
  }
  return trimmed;
}

const EDITING_LABELS: Record<string, string> = {
  reels: "ريلز بسيط",
  "full-video": "فيديو كامل",
  "podcast-ep": "حلقة بودكاست",
};

export function formatEditingDisplay(editingType: string | null | undefined): string {
  if (!editingType) return "-";
  const trimmed = editingType.trim();
  return EDITING_LABELS[trimmed.toLowerCase()] ?? trimmed.replace(/[_-]+/g, " ");
}

const SETUP_LABELS: Record<string, string> = {
  "01": "سيكلو راما",
  "02": "بودكاست",
  "03": "إنترفيو",
  "04": "مساحة فارغة",
  "st-01": "سيكلو راما",
  "st-02": "بودكاست",
  "st-03": "إنترفيو",
  "st-04": "مساحة فارغة",
  "basic": "التجهيز الأساسي",
  "cyclorama": "سيكلو راما",
  "podcast": "تجهيز بودكاست",
  "interview": "تجهيز مقابلة",
  "space_only": "المساحة فقط",
  "space-only": "المساحة فقط",
  "space_and_equipment": "المساحة + معدات الاستوديو",
  "space-with-equipment": "المساحة + معدات الاستوديو",
};

export function formatSetupDisplay(setup: string | null | undefined): string {
  if (!setup) return "التجهيز الأساسي";
  const trimmed = setup.trim();
  if (UUID_REGEX.test(trimmed)) return "التجهيز الأساسي";
  const lower = trimmed.toLowerCase();
  if (SETUP_LABELS[lower]) return SETUP_LABELS[lower];
  if (/^(st-)?0?1$/i.test(lower)) return "سيكلو راما";
  if (/^(st-)?0?2$/i.test(lower)) return "بودكاست";
  if (/^(st-)?0?3$/i.test(lower)) return "إنترفيو";
  if (/^(st-)?0?4$/i.test(lower)) return "مساحة فارغة";
  return trimmed.replace(/[_-]+/g, " ");
}

export function formatInvoiceSetupDisplay(setup: string | null | undefined): string {
  return formatSetupDisplay(setup)
    .replace(/\s*إعداد مخصص\s*/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s/|،,–—-]+|[\s/|،,–—-]+$/g, "")
    .trim();
}

export function invoiceSetupDisplay(
  booking?: Pick<NonNullable<InvoiceDetail["booking"]>, "setup_name" | "setup_type"> | null,
  setupLabel?: string | null,
): string {
  return formatInvoiceSetupDisplay(setupLabel || booking?.setup_name || booking?.setup_type);
}

export function invoiceItemTitle(invoiceItem: InvoiceItem): string {
  const title = invoiceItem.item_name || invoiceItem.description;
  if (!title || UUID_REGEX.test(title.trim())) return "بند خدمة";
  const lower = title.trim().toLowerCase();
  if (SETUP_LABELS[lower]) return SETUP_LABELS[lower];
  return title;
}

export function invoiceItemDetails(invoiceItem: InvoiceItem): string | null {
  const details = invoiceItem.item_description;
  if (!details || UUID_REGEX.test(details.trim())) return null;
  return details;
}

export function invoiceItemUnit(unit: string | null): string {
  return unit?.trim() || "خدمة";
}

export function invoiceItemUnitPrice(invoiceItem: InvoiceItem): string {
  const unitPrice = Math.round(Number(invoiceItem.unit_price || 0));
  return invoiceItem.item_key === "no_portfolio_fee_percentage"
    ? `${unitPrice}%`
    : String(unitPrice);
}
