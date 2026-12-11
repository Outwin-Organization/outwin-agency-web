import { confirmationMethodLabel } from "@/lib/booking/confirmation-method";
import { CUSTOM_SETUP_ADDONS } from "@/lib/booking/custom-setup-addons";
import {
  getSessionDetailLines,
  getSessionName,
} from "@/lib/booking/session-catalog";
import {
  photographerEquipmentDefinition,
  photographerEquipmentLabels,
} from "@/lib/booking/photographer-equipment-catalog";
import {
  getSetupCode,
  getSetupDisplayName,
} from "@/lib/booking/setup-catalog";
import { formatSpaceDisplay, formatSetupDisplay } from "@/lib/studio-admin/invoice-item-display";
import type { BookingFormValues } from "@/lib/schemas/inputs/booking-form-inputs.schema";
import type { PriceConfig } from "@/lib/schemas/price-config.schema";
import { getSessionPriceConfigKey, getPhotographerPriceKey } from "@/lib/booking/session-price-mapping";

export type BookingRequirementsAddon = {
  price_config_id?: string | null;
  key: string;
  label: string;
  quantity: number;
  price_keys: string[];
  booked_unit_price: number | null;
  booked_total_price: number | null;
  billing_mode: "booked" | "current";
};

export type BookingRequirementsSnapshot = {
  version: number;
  customer_type: "client" | "photographer";
  confirmation_method: {
    key: string | null;
    label: string | null;
  };
  space: {
    id?: string | null;
    key: string | null;
    label: string | null;
  };
  service: {
    id?: string | null;
    key: string | null;
    label: string | null;
  };
  setup: {
    id?: string | null;
    key: string | null;
    label: string | null;
    code: string | null;
  };
  session: {
    price_config_id?: string | null;
    key: string | null;
    label: string | null;
    detail_lines: string[];
    booked_unit_price: number | null;
  };
  photographer_rental: {
    key: string | null;
    label: string | null;
    equipment_ids: string[];
    equipment_labels: string[];
  } | null;
  timing: {
    date: string | null;
    time_start: string | null;
    time_end: string | null;
    duration_hours: number | null;
  };
  attendees: number | null;
  addons: BookingRequirementsAddon[];
  notes: string | null;
  pricing: {
    currency: "EGP";
    package_price_at_booking: number | null;
    estimated_total_at_booking: number | null;
  };
};

export type BookingRequirementsSummaryLine = {
  key: string;
  label: string;
  value: string;
  code?: string | null;
  priceText?: string | null;
};

export type BookingRequirementsSummary = {
  sessionLabel: string | null;
  sessionDetailsText: string | null;
  setupLabel: string | null;
  setupCode: string | null;
  confirmationMethodText: string | null;
  notes: string | null;
  lines: BookingRequirementsSummaryLine[];
};

type SetupOption = {
  id: string;
  setup_key?: string | null;
  setup_name_ar?: string | null;
};

type ServiceOption = {
  id: string;
  label?: string | null;
  service_name_ar?: string | null;
};

export type BuildSnapshotContext = {
  priceConfigs?: PriceConfig[];
  setupOptions?: SetupOption[] | null;
  serviceOptions?: ServiceOption[] | null;
  spaceLabel?: string | null;
  serviceLabel?: string | null;
  setupLabel?: string | null;
  setupCode?: string | null;
  spaceId?: string | null;
  serviceId?: string | null;
  setupId?: string | null;
};

const SERVICE_LABELS: Record<string, string> = {
  video: "ريلز ومحتوى سوشيال",
  podcast: "بودكاست",
  product: "تصوير منتجات",
  interview: "مقابلات وبرامج حوارية",
  brand: "إعلان تجاري",
  photographer_rental: "تأجير للمصورين",
};

type LegacyBookingInput = {
  booking_customer_type?: string | null;
  confirmation_method?: string | null;
  space_type?: string | null;
  space_name?: string | null;
  service_name?: string | null;
  service_type?: string | null;
  setup_type?: string | null;
  setup_name?: string | null;
  session_key?: string | null;
  session_price?: number | string | null;
  photographer_rental_type?: string | null;
  photographer_equipments?: string[] | null;
  booking_date?: string | null;
  time_slot_start?: string | null;
  time_slot_end?: string | null;
  hours_count?: number | string | null;
  attendees?: number | null;
  custom_extra_lighting?: boolean | null;
  custom_teleprompter?: boolean | null;
  custom_gimbal?: boolean | null;
  custom_cameras?: string | number | null;
  custom_notes?: string | null;
  total_amount?: number | string | null;
  requirements_snapshot?: unknown;
  requirements_version?: number | null;
};

function activeConfig(configs: PriceConfig[] | undefined, keys: string[]): PriceConfig | null {
  if (!configs) return null;
  for (const key of keys) {
    const match = configs.find((config) => config.key === key && (config.is_active ?? true));
    if (match) return match;
  }
  return null;
}

function numericValue(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function priceText(price: number | null): string | null {
  return price === null ? null : `${price.toLocaleString("ar-EG")} ج`;
}

function buildSetupAddons(
  form: BookingFormValues,
  priceConfigs?: PriceConfig[]
): BookingRequirementsAddon[] {
  const addons: BookingRequirementsAddon[] = [];
  for (const addonDef of CUSTOM_SETUP_ADDONS) {
    const field = addonDef.field;
    if (!form[field]) continue;
    const config = activeConfig(priceConfigs, [addonDef.priceKey]);
    const bookedUnitPrice = numericValue(config?.price);
    addons.push({
      price_config_id: config?.id ?? null,
      key: field,
      label: config?.name_ar ?? addonDef.label,
      quantity: 1,
      price_keys: [addonDef.priceKey],
      booked_unit_price: bookedUnitPrice,
      booked_total_price: bookedUnitPrice,
      billing_mode: "current",
    });
  }

  const cameraCount = Number.parseInt(String(form.custom_cameras ?? "0"), 10) || 0;
  if (cameraCount > 0) {
    const priceKey = "extra_camera_session";
    const config = activeConfig(priceConfigs, [priceKey]);
    const bookedUnitPrice = numericValue(config?.price);
    addons.push({
      price_config_id: config?.id ?? null,
      key: "custom_cameras",
      label: config?.name_ar ?? "كاميرا إضافية",
      quantity: cameraCount,
      price_keys: [priceKey],
      booked_unit_price: bookedUnitPrice,
      booked_total_price:
        bookedUnitPrice === null ? null : bookedUnitPrice * cameraCount,
      billing_mode: "current",
    });
  }

  return addons;
}

function buildPhotographerAddons(
  equipmentIds: string[] | undefined,
  priceConfigs?: PriceConfig[]
): BookingRequirementsAddon[] {
  return (equipmentIds ?? []).map((equipmentId) => {
    const definition = photographerEquipmentDefinition(equipmentId);
    const config = definition
      ? activeConfig(priceConfigs, [definition.priceKey])
      : null;
    const bookedUnitPrice = numericValue(config?.price);
    return {
      price_config_id: config?.id ?? null,
      key: equipmentId,
      label: config?.name_ar ?? definition?.label ?? equipmentId.replace(/[_-]+/g, " "),
      quantity: 1,
      price_keys: definition ? [definition.priceKey] : [],
      booked_unit_price: bookedUnitPrice,
      booked_total_price: bookedUnitPrice,
      billing_mode: "current" as const,
    };
  });
}

function serviceLabel(
  form: BookingFormValues,
  context?: BuildSnapshotContext
): string | null {
  if (form.customer_type === "photographer") return context?.serviceLabel ?? "تأجير للمصورين";

  const matchedService = context?.serviceOptions?.find(
    (item) => item.id === form.service
  );
  const fallbackService = form.service
    ? SERVICE_LABELS[form.service] ?? form.service
    : null;

  return (
    context?.serviceLabel ??
    matchedService?.label ??
    matchedService?.service_name_ar ??
    fallbackService ??
    null
  );
}

function setupInfo(
  form: BookingFormValues,
  context?: BuildSnapshotContext
): { label: string | null; code: string | null } {
  if (form.customer_type === "photographer") {
    return {
      label:
        form.photographer_rental_type === "space_and_equipment"
          ? "مساحة + معدات الاستوديو"
          : "مساحة فقط",
      code: form.photographer_rental_type || null,
    };
  }

  return {
    label:
      context?.setupLabel ??
      getSetupDisplayName(
        (context?.setupOptions ?? []) as never,
        form.setup || null
      ) ??
      form.setup ??
      null,
    code:
      context?.setupCode ??
      getSetupCode((context?.setupOptions ?? []) as never, form.setup || null) ??
      form.setup ??
      null,
  };
}

export function buildBookingRequirementsSnapshotFromForm(
  form: BookingFormValues,
  context?: BuildSnapshotContext
): BookingRequirementsSnapshot {
  const setup = setupInfo(form, context);
  const sessionPriceKey = form.customer_type === "photographer"
    ? getPhotographerPriceKey(form.space, form.photographer_rental_type || "space_only")
    : getSessionPriceConfigKey(form.session || "");
  const sessionConfig = activeConfig(context?.priceConfigs, sessionPriceKey ? [sessionPriceKey] : []);
  const packagePrice = numericValue(form.session_price);
  const setupAddons = buildSetupAddons(form, context?.priceConfigs);
  const photographerAddons =
    form.customer_type === "photographer"
      ? buildPhotographerAddons(
          form.photographer_equipments,
          context?.priceConfigs
        )
      : [];
  const addons = [...setupAddons, ...photographerAddons];
  const estimatedTotal =
    (packagePrice ?? 0) * Number(form.duration || 1) +
    addons.reduce((sum, addon) => sum + Number(addon.booked_total_price ?? 0), 0);

  return {
    version: 1,
    customer_type: form.customer_type === "photographer" ? "photographer" : "client",
    confirmation_method: {
      key: form.confirmation_method || null,
      label: confirmationMethodLabel(form.confirmation_method),
    },
    space: {
      id: context?.spaceId ?? null,
      key: form.space || null,
      label: context?.spaceLabel ?? form.space ?? null,
    },
    service: {
      id: context?.serviceId ?? null,
      key:
        form.customer_type === "photographer"
          ? "photographer_rental"
          : form.service || null,
      label: serviceLabel(form, context),
    },
    setup: {
      id: context?.setupId ?? null,
      key:
        form.customer_type === "photographer"
          ? form.photographer_rental_type || null
          : form.setup || null,
      label: setup.label,
      code: setup.code,
    },
    session: {
      price_config_id: sessionConfig?.id ?? null,
      key: form.session || null,
      label: sessionConfig?.name_ar ?? getSessionName(form.session) ?? null,
      detail_lines: getSessionDetailLines(form.session),
      booked_unit_price: packagePrice,
    },
    photographer_rental:
      form.customer_type === "photographer"
        ? {
            key: form.photographer_rental_type || null,
            label: setup.label,
            equipment_ids: form.photographer_equipments ?? [],
            equipment_labels: photographerEquipmentLabels(
              form.photographer_equipments, context?.priceConfigs
            ),
          }
        : null,
    timing: {
      date: form.date || null,
      time_start: form.timeStart || null,
      time_end: form.timeEnd || null,
      duration_hours: form.duration ?? null,
    },
    attendees: form.attendees ?? null,
    addons,
    notes: form.custom_notes || form.notes || null,
    pricing: {
      currency: "EGP",
      package_price_at_booking: packagePrice,
      estimated_total_at_booking: estimatedTotal || null,
    },
  };
}

export function buildBookingRequirementsSnapshotFromBookingRecord(
  booking: LegacyBookingInput,
  context?: BuildSnapshotContext
): BookingRequirementsSnapshot {
  const formLike = {
    customer_type:
      booking.booking_customer_type === "photographer"
        ? "photographer"
        : "client",
    confirmation_method: booking.confirmation_method ?? "",
    space: booking.space_type ?? "",
    service:
      booking.booking_customer_type === "photographer"
        ? ""
        : booking.service_type ?? "",
    setup: booking.setup_type ?? "",
    session: booking.session_key ?? "",
    session_price: numericValue(booking.session_price),
    photographer_rental_type: booking.photographer_rental_type ?? undefined,
    photographer_equipments: booking.photographer_equipments ?? [],
    date: booking.booking_date ?? "",
    timeStart: booking.time_slot_start ?? "",
    timeEnd: booking.time_slot_end ?? "",
    duration: booking.hours_count ?? 1,
    attendees: booking.attendees ?? undefined,
    custom_extra_lighting: Boolean(booking.custom_extra_lighting),
    custom_teleprompter: Boolean(booking.custom_teleprompter),
    custom_gimbal: Boolean(booking.custom_gimbal),
    custom_cameras: booking.custom_cameras ? String(booking.custom_cameras) : "",
    custom_notes: booking.custom_notes ?? "",
    notes: booking.custom_notes ?? "",
  } as BookingFormValues;

  return buildBookingRequirementsSnapshotFromForm(formLike, context);
}

export function buildLegacyBookingRequirementsSnapshot(
  booking: LegacyBookingInput
): BookingRequirementsSnapshot {
  const addons: BookingRequirementsAddon[] = [];
  if (booking.custom_extra_lighting) {
    addons.push({
      key: "custom_extra_lighting",
      label: "إضاءة إضافية",
      quantity: 1,
      price_keys: ["rgb_lighting"],
      booked_unit_price: null,
      booked_total_price: null,
      billing_mode: "current",
    });
  }
  if (booking.custom_teleprompter) {
    addons.push({
      key: "custom_teleprompter",
      label: "Teleprompter",
      quantity: 1,
      price_keys: ["teleprompter_session"],
      booked_unit_price: null,
      booked_total_price: null,
      billing_mode: "current",
    });
  }
  if (booking.custom_gimbal) {
    addons.push({
      key: "custom_gimbal",
      label: "معدات حركة (Gimbal / Slider)",
      quantity: 1,
      price_keys: ["gimbal_slider_session"],
      booked_unit_price: null,
      booked_total_price: null,
      billing_mode: "current",
    });
  }

  return {
    version: Number(booking.requirements_version ?? 1),
    customer_type:
      booking.booking_customer_type === "photographer" ? "photographer" : "client",
    confirmation_method: {
      key: booking.confirmation_method ?? null,
      label: confirmationMethodLabel(booking.confirmation_method),
    },
    space: {
      key: booking.space_type ?? null,
      label: booking.space_name ?? booking.space_type ?? null,
    },
    service: {
      key: booking.service_type ?? null,
      label: booking.service_name ?? SERVICE_LABELS[booking.service_type ?? ""] ?? booking.service_type ?? null,
    },
    setup: {
      key: booking.setup_type ?? booking.photographer_rental_type ?? null,
      label:
        booking.setup_name ??
        booking.setup_type ??
        booking.photographer_rental_type ??
        null,
      code: booking.setup_type ?? booking.photographer_rental_type ?? null,
    },
    session: {
      key: booking.session_key ?? null,
      label: getSessionName(booking.session_key) ?? booking.session_key ?? null,
      detail_lines: getSessionDetailLines(booking.session_key),
      booked_unit_price: numericValue(booking.session_price),
    },
    photographer_rental:
      booking.booking_customer_type === "photographer"
        ? {
            key: booking.photographer_rental_type ?? null,
            label:
              booking.photographer_rental_type === "space_and_equipment"
                ? "مساحة + معدات الاستوديو"
                : "مساحة فقط",
            equipment_ids: booking.photographer_equipments ?? [],
            equipment_labels: photographerEquipmentLabels(
              booking.photographer_equipments
            ),
          }
        : null,
    timing: {
      date: booking.booking_date ?? null,
      time_start: booking.time_slot_start ?? null,
      time_end: booking.time_slot_end ?? null,
      duration_hours: numericValue(booking.hours_count),
    },
    attendees: booking.attendees ?? null,
    addons,
    notes: booking.custom_notes ?? null,
    pricing: {
      currency: "EGP",
      package_price_at_booking: numericValue(booking.session_price),
      estimated_total_at_booking: numericValue(booking.total_amount),
    },
  };
}

export function isBookingRequirementsSnapshot(
  value: unknown
): value is BookingRequirementsSnapshot {
  if (!value || typeof value !== "object") return false;

  const snapshot = value as Partial<BookingRequirementsSnapshot>;

  return (
    typeof snapshot.version === "number" &&
    (snapshot.customer_type === "client" ||
      snapshot.customer_type === "photographer") &&
    typeof snapshot.confirmation_method === "object" &&
    snapshot.confirmation_method !== null &&
    typeof snapshot.space === "object" &&
    snapshot.space !== null &&
    typeof snapshot.service === "object" &&
    snapshot.service !== null &&
    typeof snapshot.setup === "object" &&
    snapshot.setup !== null &&
    typeof snapshot.session === "object" &&
    snapshot.session !== null &&
    Array.isArray(snapshot.addons) &&
    typeof snapshot.pricing === "object" &&
    snapshot.pricing !== null
  );
}

export function readBookingRequirementsSnapshot(
  booking: LegacyBookingInput,
  context?: BuildSnapshotContext
): BookingRequirementsSnapshot {
  const snapshot = isBookingRequirementsSnapshot(booking.requirements_snapshot)
    ? booking.requirements_snapshot
    : buildLegacyBookingRequirementsSnapshot(booking);
  const configs = context?.priceConfigs;
  const packageKey = getSessionPriceConfigKey(snapshot.session.key ?? "") ?? snapshot.session.key;
  const packageConfig = snapshot.session.price_config_id
    ? configs?.find((config) => config.id === snapshot.session.price_config_id)
    : activeConfig(configs, packageKey ? [packageKey] : []);
  return {
    ...snapshot,
    space: { ...snapshot.space, label: context?.spaceLabel ?? booking.space_name ?? snapshot.space.label },
    service: { ...snapshot.service, label: context?.serviceLabel ?? booking.service_name ?? snapshot.service.label },
    setup: { ...snapshot.setup, label: context?.setupLabel ?? booking.setup_name ?? snapshot.setup.label },
    session: {
      ...snapshot.session,
      price_config_id: packageConfig?.id ?? snapshot.session.price_config_id ?? null,
      label: packageConfig?.name_ar ?? snapshot.session.label,
    },
    photographer_rental: snapshot.photographer_rental ? {
      ...snapshot.photographer_rental,
      equipment_labels: photographerEquipmentLabels(snapshot.photographer_rental.equipment_ids, configs),
    } : null,
    addons: snapshot.addons.map((addon) => {
      const config = addon.price_config_id
        ? configs?.find((item) => item.id === addon.price_config_id)
        : activeConfig(configs, addon.price_keys);
      return { ...addon, price_config_id: config?.id ?? addon.price_config_id ?? null, label: config?.name_ar ?? addon.label };
    }),
  };
}

export function buildBookingRequirementsSummary(
  snapshot: BookingRequirementsSnapshot
): BookingRequirementsSummary {
  const lines: BookingRequirementsSummaryLine[] = [];

  if (snapshot.space.label) {
    lines.push({ key: "space", label: "المساحة", value: formatSpaceDisplay(snapshot.space.label) });
  }
  if (snapshot.service.label) {
    lines.push({ key: "service", label: "الخدمة", value: snapshot.service.label });
  }
  if (snapshot.session.label) {
    lines.push({
      key: "session",
      label: "الباقة",
      value: snapshot.session.label,
      priceText: priceText(snapshot.session.booked_unit_price),
    });
  }
  if (snapshot.session.detail_lines.length > 0) {
    lines.push({
      key: "session_details",
      label: "تفاصيل الباقة",
      value: snapshot.session.detail_lines.join("، "),
    });
  }
  const setupDisplayValue = formatSetupDisplay(snapshot.setup.label ?? snapshot.setup.code);
  if (setupDisplayValue) {
    lines.push({
      key: "setup",
      label: "السيت أب",
      value: setupDisplayValue,
      code: snapshot.setup.code,
    });
  }

  for (const addon of snapshot.addons) {
    lines.push({
      key: `addon:${addon.key}`,
      label: addon.label,
      value: addon.quantity > 1 ? String(addon.quantity) : "محدد",
      priceText: priceText(addon.booked_total_price),
    });
  }

  return {
    sessionLabel: snapshot.session.label,
    sessionDetailsText: snapshot.session.detail_lines.join("، ") || null,
    setupLabel: formatSetupDisplay(snapshot.setup.label ?? snapshot.setup.code),
    setupCode: snapshot.setup.code,
    confirmationMethodText: snapshot.confirmation_method.label,
    notes: snapshot.notes,
    lines,
  };
}




