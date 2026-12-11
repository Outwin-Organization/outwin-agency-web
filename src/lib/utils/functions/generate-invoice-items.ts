import type { PriceConfig } from "@/lib/schemas/price-config.schema";
import { getEditingPriceKeys } from "@/lib/booking/editing-catalog";
import { getSessionPriceConfigKey } from "@/lib/booking/session-price-mapping";
import { formatSpaceDisplay } from "@/lib/studio-admin/invoice-item-display";
import { getSessionDetailLines, getSessionName } from "@/lib/booking/session-catalog";
import { photographerEquipmentDefinition } from "@/lib/booking/photographer-equipment-catalog";
import {
  readBookingRequirementsSnapshot,
  type BookingRequirementsSnapshot,
} from "@/lib/booking/requirements-snapshot";

export interface BookingData {
  id: string;
  customer_type?: string | null;
  booking_customer_type?: string | null;
  photographer_rental_type?: string | null;
  space_type?: string | null;
  space?: string | null;
  setup_type?: string | null;
  setup?: string | null;
  service_type?: string | null;
  session_key?: string | null;
  session_price?: string | number | null;
  requirements_snapshot?: BookingRequirementsSnapshot | null;
  requirements_version?: number | null;
  pricing_review_required?: boolean | null;
  pricing_review_reason?: string | null;
  equipment_option?: string | null;
  needs_photographer?: string | boolean | null;
  photographer_equipments?: string[] | null;
  space_name?: string | null;
  service_name?: string | null;
  session_price_config_id?: string | null;
  setup_name?: string | null;
  hours_count?: string | number | null;
  duration?: string | number | null;
  start_time?: string | null;
  end_time?: string | null;
  time_slot_start?: string | null;
  time_slot_end?: string | null;
  custom_podcast_mic?: boolean | null;
  custom_extra_lighting?: boolean | null;
  custom_teleprompter?: boolean | null;
  custom_gimbal?: boolean | null;
  custom_decoration?: boolean | null;
  custom_makeup_artist?: boolean | null;
  custom_cameras?: string | number | null;
  script_status?: string | null;
  needs_editing?: string | boolean | null;
  editing_type?: string | null;
  editing_count?: string | number | null;
  overtime_hours?: string | number | null;
  no_portfolio_fee?: boolean | null;
  privacy?: boolean | null;
  total_price?: string | number | null;
  total_amount?: string | number | null;
}

export interface InvoiceLineItem {
  price_config_key: string;
  price_config_id?: string | null;
  description: string;
  itemDescription?: string | null;
  unit: string;
  quantity: number;
  unit_price_at_time: number;
  total_price: number;
}

export interface InvoiceGenerationResult {
  items: InvoiceLineItem[];
  pricingReviewRequired: boolean;
  pricingReviewReason: string | null;
}

function normalizedKey(value: string): string {
  return value.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

function spacePricePrefix(value: string): string {
  const key = normalizedKey(value);
  if (["main", "main_studio", "studio"].includes(key)) return "studio";
  if (["sycolorama", "cyclorama", "cyc"].includes(key)) return "cyc";
  return key;
}

function setupPriceSegment(value: string): string {
  return normalizedKey(value).replace(/^(studio|cyc)_/, "").replace(/_hourly$/, "");
}

function priceAmount(config: PriceConfig): number {
  const amount = Number(config.price);
  if (!Number.isFinite(amount) || amount < 0) throw new Error(`Invalid price for active config: ${config.key}`);
  return amount;
}

function requiredConfig(configs: PriceConfig[], keys: string[]): PriceConfig {
  for (const key of keys) {
    const config = configs.find((candidate) => candidate.key === key);
    if (config) return config;
  }
  throw new Error(`Missing active price config: ${keys[0]}`);
}

function optionalConfig(configs: PriceConfig[], keys: string[]): PriceConfig | null {
  for (const key of keys) {
    const config = configs.find((candidate) => candidate.key === key);
    if (config) return config;
  }
  return null;
}

function billableHours(booking: BookingData): number {
  const explicitHours = Number(booking.hours_count ?? booking.duration);
  if (Number.isFinite(explicitHours) && explicitHours > 0) return explicitHours;

  const start = booking.start_time ?? booking.time_slot_start;
  const end = booking.end_time ?? booking.time_slot_end;
  if (!start || !end) return 1;
  const minutes = (time: string) => {
    const [hour, minute = "0"] = time.split(":");
    return Number(hour) * 60 + Number(minute);
  };
  const difference = minutes(end) - minutes(start);
  return (difference > 0 ? difference : difference + 1440) / 60;
}

function displayName(value: string | null | undefined, fallback: string): string {
  if (!value || /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(value)) return fallback;
  return value.replace(/[_-]+/g, " ");
}

function displayUnit(config: PriceConfig, catalogUnit: string): string {
  const configuredUnit = config.unit_label_ar?.trim();
  return configuredUnit?.startsWith("سعر/") || configuredUnit === "نسبة من الإجمالي"
    ? configuredUnit
    : catalogUnit;
}


function lineItem(config: PriceConfig, quantity: number, catalogUnit: string): InvoiceLineItem {
  const unitPrice = Math.round(priceAmount(config));
  const qty = Number(quantity);
  return {
    price_config_key: config.key,
    price_config_id: config.id ?? null,
    description: config.name_ar,
    unit: displayUnit(config, catalogUnit),
    quantity: qty,
    unit_price_at_time: unitPrice,
    total_price: Math.round(unitPrice * qty),
  };
}

function selected(value: string | boolean | null | undefined): boolean {
  return value === true || ["yes", "true"].includes(String(value).toLowerCase());
}


function equipmentAddonItems(booking: BookingData, configs: PriceConfig[]): InvoiceLineItem[] {
  const addonItems: InvoiceLineItem[] = [];
  if (selected(booking.custom_podcast_mic)) {
    const micConfig = optionalConfig(configs, ["podcast_mic"]);
    if (micConfig) {
      addonItems.push(lineItem(micConfig, 1, "سعر/ميكروفون/جلسة"));
    } else {
      addonItems.push(includedSelectionItem("custom_podcast_mic", "ميكروفون إضافي (Podcast Mic)"));
    }
  }
  if (selected(booking.custom_teleprompter)) {
    addonItems.push(lineItem(requiredConfig(configs, ["teleprompter_session"]), 1, "سعر/جلسة"));
  }
  if (selected(booking.custom_gimbal)) {
    addonItems.push(lineItem(requiredConfig(configs, ["gimbal_slider_session"]), 1, "سعر/جلسة"));
  }
  if (selected(booking.custom_extra_lighting)) {
    const lightConfig = optionalConfig(configs, ["rgb_lighting"]);
    if (lightConfig) {
      addonItems.push(lineItem(lightConfig, 1, "سعر/جلسة"));
    } else {
      addonItems.push(includedSelectionItem("custom_extra_lighting", "إضاءة إضافية (RGB Lighting)"));
    }
  }
  if (selected(booking.custom_decoration)) {
    const decoConfig = optionalConfig(configs, ["custom_decoration"]);
    if (decoConfig) {
      addonItems.push(lineItem(decoConfig, 1, "سعر/جلسة"));
    } else {
      addonItems.push(includedSelectionItem("custom_decoration", "ديكور مخصص"));
    }
  }
  const cameraCount = Number.parseInt(String(booking.custom_cameras ?? "0"), 10) || 0;
  if (cameraCount > 0) {
    addonItems.push(lineItem(requiredConfig(configs, ["extra_camera_session"]), cameraCount, "سعر/كاميرا/جلسة"));
  }

  for (const equipment of booking.photographer_equipments ?? []) {
    const definition = photographerEquipmentDefinition(equipment);
    if (!definition) {
      addonItems.push(includedSelectionItem(`photographer_equipment:${equipment}`, `معدات إضافية: ${selectionLabel(equipment)}`));
      continue;
    }

    const config = optionalConfig(configs, [definition.priceKey]);
    if (config) {
      addonItems.push(lineItem(config, 1, "سعر/جلسة"));
      continue;
    }

    addonItems.push(includedSelectionItem(`photographer_equipment:${definition.id}`, `معدات إضافية: ${definition.label}`));
  }

  return addonItems;
}

function scriptServiceItem(booking: BookingData, configs: PriceConfig[]): InvoiceLineItem | null {
  const status = normalizedKey(booking.script_status || "");
  if (["need_script", "need_help"].includes(status)) {
    return lineItem(requiredConfig(configs, ["script_writing", "service_script_writing"]), 1, "سعر/سكريبت");
  }
  if (status === "review") return lineItem(requiredConfig(configs, ["script_review"]), 1, "سعر/مراجعة");
  return null;
}

function editingServiceItem(booking: BookingData, configs: PriceConfig[]): InvoiceLineItem | null {
  if (!selected(booking.needs_editing)) return null;
  const config = requiredConfig(configs, getEditingPriceKeys(booking.editing_type));
  const count = Math.max(Number.parseInt(String(booking.editing_count ?? "1"), 10) || 1, 1);
  return lineItem(config, count, config.key === "editing_podcast_full" ? "سعر/حلقة" : "سعر/قطعة");
}

function overtimeItem(booking: BookingData, configs: PriceConfig[]): InvoiceLineItem | null {
  const overtimeHours = Number(booking.overtime_hours ?? 0);
  if (!Number.isFinite(overtimeHours) || overtimeHours <= 0) return null;
  return lineItem(requiredConfig(configs, ["overtime_hourly"]), overtimeHours, "سعر/ساعة");
}

function privacyFeeItem(booking: BookingData, configs: PriceConfig[], currentItems: InvoiceLineItem[]): InvoiceLineItem | null {
  if (!selected(booking.no_portfolio_fee) && !selected(booking.privacy)) return null;
  const config = requiredConfig(configs, ["no_portfolio_fee_percentage"]);
  const feeBase = currentItems.reduce((total, invoiceItem) => total + invoiceItem.total_price, 0);
  const feeAmount = Math.round(feeBase * priceAmount(config) / 100);
  return {
    price_config_key: config.key,
    price_config_id: config.id ?? null,
    description: config.name_ar,
    unit: displayUnit(config, "نسبة من الإجمالي"),
    quantity: 1,
    unit_price_at_time: Math.round(priceAmount(config)),
    total_price: feeAmount,
  };
}

function includedSelectionItem(key: string, description: string): InvoiceLineItem {
  return {
    price_config_key: key,
    description,
    unit: "ضمن الباقة",
    quantity: 1,
    unit_price_at_time: 0,
    total_price: 0,
  };
}

function nonBillableRequirementItem(key: string, description: string, quantity = 1): InvoiceLineItem {
  return {
    price_config_key: key,
    description,
    unit: "ضمن المتطلبات",
    quantity: Math.max(Math.round(quantity), 1),
    unit_price_at_time: 0,
    total_price: 0,
  };
}

function formatSpaceName(space: string | null | undefined): string {
  return formatSpaceDisplay(space);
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

function formatSetupName(setup: string | null | undefined): string {
  if (!setup) return "التجهيز الأساسي";
  const trimmed = setup.trim();
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
    return "التجهيز الأساسي";
  }
  const lower = trimmed.toLowerCase();
  if (SETUP_LABELS[lower]) return SETUP_LABELS[lower];
  if (/^(st-)?0?1$/i.test(lower)) return "سيكلو راما";
  if (/^(st-)?0?2$/i.test(lower)) return "بودكاست";
  if (/^(st-)?0?3$/i.test(lower)) return "إنترفيو";
  if (/^(st-)?0?4$/i.test(lower)) return "مساحة فارغة";
  return trimmed.replace(/[_-]+/g, " ");
}

const SERVICE_LABELS: Record<string, string> = {
  photo: "تصوير فوتوغرافي",
  podcast: "بودكاست",
  video: "إنتاج فيديو",
  brand: "محتوى للبراندات",
  interview: "برنامج حواري ومقابلات",
  product: "تصوير منتجات",
  photographer_rental: "تأجير للمصورين",
  other: "خدمة الاستوديو",
};

function formatServiceName(service: string | null | undefined): string {
  if (!service) return "خدمة الاستوديو";
  const trimmed = service.trim();
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
    return "خدمة الاستوديو";
  }
  const lower = trimmed.toLowerCase();
  return SERVICE_LABELS[lower] ?? trimmed.replace(/[_-]+/g, " ");
}

function sessionInvoiceItem(booking: BookingData, spaceName: string, setupName: string, configs: PriceConfig[]): InvoiceLineItem | null {
  const sessionKey = booking.session_key?.trim();
  const hourlyPrice = Math.round(Number(booking.session_price));
  if (!sessionKey || !Number.isFinite(hourlyPrice) || hourlyPrice <= 0) return null;

  const config = booking.session_price_config_id
    ? configs.find((candidate) => candidate.id === booking.session_price_config_id)
    : optionalConfig(configs, [getSessionPriceConfigKey(sessionKey) ?? sessionKey]);
  const sessionName = config?.name_ar ?? getSessionName(sessionKey) ?? sessionKey;
  const sessionDetails = getSessionDetailLines(sessionKey).join("، ");
  const isPhotographer = booking.booking_customer_type === "photographer" || booking.customer_type === "photographer";
  const serviceName = booking.service_name ?? (isPhotographer ? "تأجير للمصورين" : formatServiceName(booking.service_type));
  const spaceFormatted = formatSpaceName(spaceName);
  const setupFormatted = isPhotographer
    ? (booking.photographer_rental_type === "space_and_equipment" ? "المساحة + معدات الاستوديو" : "المساحة فقط")
    : formatSetupName(setupName);
  const hours = Math.max(1, Math.round(billableHours(booking)));
  return {
    price_config_key: sessionKey,
    price_config_id: config?.id ?? booking.session_price_config_id ?? null,
    description: `خدمة ${serviceName}: ${sessionName} — ${spaceFormatted} — ${setupFormatted}`,
    itemDescription: sessionDetails || null,
    unit: "خدمة",
    quantity: hours,
    unit_price_at_time: hourlyPrice,
    total_price: Math.round(hourlyPrice * hours),
  };
}

const EQUIPMENT_LABELS: Record<string, string> = { "space-only": "المساحة فقط", "space-with-equipment": "المساحة + المعدات", prime_lens: "كاميرا إضافية + Prime Lens", teleprompter: "Teleprompter", podcast_mic: "ميكروفون إضافي", gimbal_slider: "جيمبال / سلايدر", custom_decoration: "ديكور مخصص", rgb_lighting: "إضاءة RGB إضافية", makeup_artist: "خبير مكياج" };

function selectionLabel(value: string): string {
  if (!value || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.trim())) {
    return "خدمة الاستوديو";
  }
  return SERVICE_LABELS[value] ?? EQUIPMENT_LABELS[value] ?? value.replace(/[_-]+/g, " ");
}

function selectionDetails(booking: BookingData, spaceName: string, setupName: string): InvoiceLineItem[] {
  const isPhotographer = booking.booking_customer_type === "photographer" || booking.customer_type === "photographer";
  const serviceName = booking.service_name ?? (isPhotographer ? "تأجير للمصورين" : (booking.service_type ? formatServiceName(booking.service_type) : null));
  const spaceFormatted = formatSpaceName(spaceName);
  const setupFormatted = isPhotographer
    ? (booking.photographer_rental_type === "space_and_equipment" ? "المساحة + معدات الاستوديو" : "المساحة فقط")
    : formatSetupName(setupName);

  const details = [
    ...(serviceName ? [includedSelectionItem("service", `الخدمة: ${serviceName}`)] : []),
    includedSelectionItem("space", `المساحة: ${spaceFormatted}`),
    includedSelectionItem(isPhotographer ? "rental_type" : "setup", isPhotographer ? `نوع الإيجار: ${setupFormatted}` : `التجهيز: ${setupFormatted}`),
  ];

  if (booking.equipment_option) {
    details.push(includedSelectionItem("equipment_option", selectionLabel(booking.equipment_option)));
  }
  if (selected(booking.needs_photographer)) {
    details.push(includedSelectionItem("photographer", "مصور من الاستوديو"));
  }
  return details;
}

function snapshotInvoiceItems(booking: BookingData, configs: PriceConfig[]): InvoiceGenerationResult {
  if (!booking.requirements_snapshot) {
    return { items: [], pricingReviewRequired: false, pricingReviewReason: null };
  }

  const snapshot = readBookingRequirementsSnapshot(booking, { priceConfigs: configs });
  const sessionKey = snapshot.session.key?.trim();
  const sessionPrice = Math.round(Number(snapshot.session.booked_unit_price ?? 0));
  const items: InvoiceLineItem[] = [];
  const reviewReasons: string[] = [];

  const isPhotographer = snapshot.customer_type === "photographer" || booking.customer_type === "photographer" || booking.booking_customer_type === "photographer";
  const serviceName = booking.service_name ?? snapshot.service.label ?? (isPhotographer ? "تأجير للمصورين" : formatServiceName(booking.service_type));
  const spaceFormatted = formatSpaceName(snapshot.space.label ?? booking.space_type);
  const setupFormatted = isPhotographer
    ? (snapshot.setup.label ?? (booking.photographer_rental_type === "space_and_equipment" ? "المساحة + معدات الاستوديو" : "المساحة فقط"))
    : formatSetupName(snapshot.setup.label ?? snapshot.setup.code ?? booking.setup_type);

  if (sessionKey && snapshot.session.booked_unit_price !== null && Number.isFinite(sessionPrice) && sessionPrice >= 0) {
    const hours = Math.max(1, Math.round(snapshot.timing.duration_hours ?? billableHours(booking)));
    items.push({
      price_config_key: sessionKey,
      price_config_id: snapshot.session.price_config_id ?? booking.session_price_config_id ?? null,
      description: `خدمة ${serviceName}: ${snapshot.session.label ?? sessionKey} — ${spaceFormatted} — ${setupFormatted}`,
      itemDescription: snapshot.session.detail_lines.join("، ") || null,
      unit: "خدمة",
      quantity: hours,
      unit_price_at_time: sessionPrice,
      total_price: Math.round(sessionPrice * hours),
    });
  }

  if (snapshot.service.label || booking.service_type || isPhotographer) {
    items.push(includedSelectionItem("service", `الخدمة: ${serviceName}`));
  }
  items.push(includedSelectionItem("space", `المساحة: ${spaceFormatted}`));
  items.push(includedSelectionItem(isPhotographer ? "rental_type" : "setup", isPhotographer ? `نوع الإيجار: ${setupFormatted}` : `التجهيز: ${setupFormatted}`));

  for (const addon of snapshot.addons) {
    const config = addon.price_config_id
      ? configs.find((candidate) => candidate.id === addon.price_config_id) ?? null
      : addon.price_keys.length > 0 ? optionalConfig(configs, addon.price_keys) : null;
    if (config) {
      items.push(lineItem(config, Math.max(Math.round(addon.quantity), 1), config.unit_label_ar?.trim() || "سعر/جلسة"));
      continue;
    }

    items.push({
      ...nonBillableRequirementItem(addon.key, addon.label, addon.quantity),
      price_config_id: addon.price_config_id ?? null,
    });
    if (addon.price_keys.length > 0) {
      reviewReasons.push(`السعر النشط غير متاح للإضافة: ${addon.label}`);
    }
  }

  return {
    items,
    pricingReviewRequired: reviewReasons.length > 0,
    pricingReviewReason: reviewReasons.length > 0 ? reviewReasons.join(" | ") : null,
  };
}

function legacyBaseItem(booking: BookingData, configs: PriceConfig[]): InvoiceLineItem {
  const spacePrefix = spacePricePrefix(booking.space_type || booking.space || "");
  const setupSegment = setupPriceSegment(booking.setup_type || booking.setup || "basic");
  const config = requiredConfig(configs, [
    ...(!spacePrefix ? ["space_setuptype_hourly"] : []),
    `${spacePrefix}_${setupSegment}_hourly`,
    `${spacePrefix}_hourly`,
    "base_hourly_rate",
  ]);
  const serviceName = booking.service_name ?? formatServiceName(booking.service_type);
  const spaceName = formatSpaceName(booking.space_name ?? booking.space_type ?? booking.space);
  const setupName = formatSetupName(booking.setup_name ?? booking.setup_type ?? booking.setup);
  return {
    ...lineItem(config, Math.max(1, Math.round(billableHours(booking))), "خدمة"),
    description: `خدمة ${serviceName} (${spaceName} — ${setupName})`,
  };
}

export function generateInvoiceItemsWithMetadataFromBooking(
  booking: BookingData,
  priceConfigs: PriceConfig[]
): InvoiceGenerationResult {
  const activeConfigs = priceConfigs.filter((config) => config.is_active ?? true);
  const snapshotResult = snapshotInvoiceItems(booking, activeConfigs);

  if (snapshotResult.items.length > 0) {
    const snapshot = readBookingRequirementsSnapshot(booking);
    const baseItems = !snapshot.session.key
      ? [legacyBaseItem(booking, activeConfigs)]
      : [];
    const editingItem = editingServiceItem(booking, activeConfigs);
    const scriptItem = scriptServiceItem(booking, activeConfigs);
    const extraTimeItem = overtimeItem(booking, activeConfigs);
    const items = [
      ...baseItems,
      ...snapshotResult.items,
      ...(scriptItem ? [scriptItem] : []),
      ...(editingItem ? [editingItem] : []),
      ...(extraTimeItem ? [extraTimeItem] : []),
    ];
    const privacyItem = privacyFeeItem(booking, activeConfigs, items);
    return {
      items: privacyItem ? [...items, privacyItem] : items,
      pricingReviewRequired: snapshotResult.pricingReviewRequired,
      pricingReviewReason: snapshotResult.pricingReviewReason,
    };
  }

  const spaceName = displayName(booking.space_name ?? booking.space_type ?? booking.space, "الاستوديو");
  const setupName = displayName(booking.setup_name ?? booking.setup_type ?? booking.setup, "التجهيز الأساسي");
  const sessionItem = sessionInvoiceItem(booking, spaceName, setupName, activeConfigs);

  if (sessionItem) {
    const editingItem = editingServiceItem(booking, activeConfigs);
    const scriptItem = scriptServiceItem(booking, activeConfigs);
    const extraTimeItem = overtimeItem(booking, activeConfigs);
    const sessionItems = [
      sessionItem,
      ...selectionDetails(booking, spaceName, setupName),
      ...equipmentAddonItems(booking, activeConfigs),
      ...(scriptItem ? [scriptItem] : []),
      ...(editingItem ? [editingItem] : []),
      ...(extraTimeItem ? [extraTimeItem] : []),
    ];
    const privacyItem = privacyFeeItem(booking, activeConfigs, sessionItems);
    return {
      items: privacyItem ? [...sessionItems, privacyItem] : sessionItems,
      pricingReviewRequired: false,
      pricingReviewReason: null,
    };
  }

  const legacyItems = [
    legacyBaseItem(booking, activeConfigs),
    ...selectionDetails(booking, spaceName, setupName),
    ...equipmentAddonItems(booking, activeConfigs),
  ];
  const scriptItem = scriptServiceItem(booking, activeConfigs);
  if (scriptItem) legacyItems.push(scriptItem);
  const editingItem = editingServiceItem(booking, activeConfigs);
  if (editingItem) legacyItems.push(editingItem);
  const extraTimeItem = overtimeItem(booking, activeConfigs);
  if (extraTimeItem) legacyItems.push(extraTimeItem);
  const privacyItem = privacyFeeItem(booking, activeConfigs, legacyItems);
  if (privacyItem) legacyItems.push(privacyItem);
  return {
    items: legacyItems,
    pricingReviewRequired: false,
    pricingReviewReason: null,
  };
}

export function generateInvoiceItemsFromBooking(
  booking: BookingData,
  priceConfigs: PriceConfig[]
): InvoiceLineItem[] {
  return generateInvoiceItemsWithMetadataFromBooking(booking, priceConfigs).items;
}

