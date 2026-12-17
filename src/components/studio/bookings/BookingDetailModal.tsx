"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "@/i18n/routing";
import { toast } from "sonner";
import { buildWaMeLink } from "@/lib/studio-admin/whatsapp";
import { calculateBookingPricing } from "@/lib/studio-admin/booking-pricing";
import useBookingDetail from "@/features/studio-admin/hooks/useBookingDetail";
import { useInvoices } from "@/features/studio-admin/hooks/useInvoices";
import { updateBookingAction } from "@/features/studio-admin/actions/booking/update-booking.action";
import { useCurrentProfile } from "@/features/auth/hooks/useCurrentProfile";
import useSpace from "@/features/studio-admin/hooks/use-space";
import useService from "@/features/studio-admin/hooks/use-service";
import useSetups from "@/features/studio-admin/hooks/useSetups";
import { BookingStatusModal } from "./BookingStatusModal";
import { BookingBottomBar } from "./BookingBottomBar";
import type { ExpandedBookingDetail } from "@/lib/supabase/services/booking/get-booking-detail-by-id.service";
import { RAW_MEDIA_DELIVERY_OPTIONS, rawMediaDeliveryLabel, type RawMediaDelivery } from "@/lib/booking/raw-media-delivery";
import {
  buildBookingRequirementsSummary,
  readBookingRequirementsSnapshot,
} from "@/lib/booking/requirements-snapshot";
import { confirmationMethodLabel, CONFIRMATION_METHOD_OPTIONS } from "@/lib/booking/confirmation-method";
import { formatSlotRange12h, formatSlotTime12h } from "@/lib/booking/formatters/format-time";
import { formatEditingDisplay, formatSpaceDisplay, formatSetupDisplay } from "@/lib/studio-admin/invoice-item-display";
interface BookingDetailModalProps {
  bookingId: string | null;
  onClose: () => void;
}

type EditableBookingFields = {
  space_type: string;
  service_type: string;
  setup_type: string;
  confirmation_method: "whatsapp" | "phone_call" | "";
  booking_date: string;
  time_slot_start: string;
  time_slot_end: string;
  attendees: number;
  script_status: string;
  script_idea: string;
  script_file_name: string;
  equipment_option: string;
  needs_photographer: boolean;
  needs_editing: boolean;
  editing_type: string;
  raw_media_delivery: RawMediaDelivery | "";
  custom_cameras: string;
  custom_extra_lighting: boolean;
  custom_teleprompter: boolean;
  custom_gimbal: boolean;
  custom_notes: string;
  base_price: number;
  discount_percentage: number;
  deposit_required: number;
  amount_paid: number;
  invoice_notes: string;
  location_address: string;
  distance_category: "inside_damietta" | "neighboring_gov" | "remote_gov" | "";
  is_indoor_location: boolean | null;
  has_power_supply: "yes" | "no" | "unsure" | "";
  location_description: string;
};

interface DisplayField {
  key: keyof EditableBookingFields | string;
  label: string;
  value: ReactNode;
  editable?: keyof EditableBookingFields;
  type?: "text" | "number" | "date" | "time" | "checkbox" | "textarea" | "select";
  options?: { value: string; label: string }[];
}

interface DisplayGroup {
  title: string;
  icon: string;
  editable: boolean;
  fields: DisplayField[];
}

function money(value: unknown) {
  const amount = Math.round(Number(value ?? 0));
  return `${amount.toLocaleString("ar-EG")} جنيه`;
}

function primitiveDisplayValue(value: unknown): ReactNode {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return value ? "نعم" : "لا";
  return String(value);
}

const SCRIPT_STATUS_LABELS: Record<string, string> = {
  "has-script": "السكريبت جاهز",
  "need-help": "يحتاج مساعدة في كتابة السكريبت",
  "no-script": "بدون سكريبت",
};

function scriptStatusDisplay(value: unknown): ReactNode {
  if (value === null || value === undefined || value === "") return "-";
  const status = String(value).trim().toLowerCase();
  return SCRIPT_STATUS_LABELS[status] ?? String(value);
}

function catalogText(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function catalogRecordMatches(record: Record<string, unknown>, selectedId: string): boolean {
  return [record.id, record.space_key, record.service_key, record.setup_key].some((candidate) => catalogText(candidate) === selectedId);
}

const BOOKING_CATALOG_FALLBACK_LABELS: Record<string, string> = {
  photographer_rental: "تأجير للمصورين",
  space_only: "مساحة فقط",
  space_and_equipment: "مساحة + معدات الاستوديو",
  outdoor: "تصوير خارجي",
};

function resolveLabel(items: unknown[] | undefined, id: string | null | undefined, labelKey: string): string {
  const selectedId = catalogText(id);
  if (!selectedId) return "-";

  const match = items
    ?.map((entry) => entry as Record<string, unknown>)
    .find((entry) => catalogRecordMatches(entry, selectedId));

  const resolved = catalogText(match?.[labelKey]) ?? BOOKING_CATALOG_FALLBACK_LABELS[selectedId];
  if (resolved) return resolved;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(selectedId)) {
    return "-";
  }
  return selectedId;
}

function isValidWhatsAppPhone(phone: string | null | undefined): boolean {
  return /^\+?\d{10,15}$/.test((phone ?? "").trim());
}

function numberValue(value: unknown, fallback = 0) {
  const numeric = Number(value ?? fallback);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function editingRequested(value: unknown): boolean {
  return value === true || value === "yes" || value === "true";
}

function yesNoDisplay(value: unknown): ReactNode {
  if (value === null || value === undefined || value === "") return "-";
  return editingRequested(value) ? "نعم" : "لا";
}

function timeMinutes(value: string): number | null {
  const match = /^(\d{2}):(\d{2})/.exec(value);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function bookingDurationHours(values: Pick<EditableBookingFields, "time_slot_start" | "time_slot_end">): number {
  const start = timeMinutes(values.time_slot_start);
  const end = timeMinutes(values.time_slot_end);
  if (start === null || end === null || end <= start) return 0;
  return Math.ceil((end - start) / 60);
}

function durationDisplay(values: Pick<EditableBookingFields, "time_slot_start" | "time_slot_end">): ReactNode {
  const hours = bookingDurationHours(values);
  return hours > 0 ? `${hours} ساعة` : "-";
}

export function editableDefaults(detail: ExpandedBookingDetail): EditableBookingFields {
  const basePrice = numberValue(detail.base_price ?? detail.total_amount);
  const discountAmount = numberValue(detail.discount_amount);
  const discountPercentage = basePrice > 0 ? Math.round((discountAmount / basePrice) * 10000) / 100 : 0;
  const defaultDeposit = basePrice * 0.5;

  return {
    space_type: detail.space_type === "outdoor" ? "outdoor" : detail.space_type_id ?? detail.space_type ?? "",
    service_type: detail.service_id ?? detail.service_type ?? "",
    setup_type: detail.setup_id ?? detail.setup_type ?? "",
    confirmation_method: (detail.confirmation_method as "whatsapp" | "phone_call" | null) ?? "whatsapp",
    booking_date: detail.booking_date ?? "",
    time_slot_start: detail.time_slot_start?.slice(0, 5) ?? "",
    time_slot_end: detail.time_slot_end?.slice(0, 5) ?? "",
    attendees: numberValue(detail.attendees, 1),
    script_status: String(detail.script_status ?? ""),
    script_idea: String(detail.script_idea ?? ""),
    script_file_name: String(detail.script_file_name ?? ""),
    equipment_option: String(detail.equipment_option ?? ""),
    needs_photographer: editingRequested(detail.needs_photographer),
    needs_editing: editingRequested(detail.needs_editing),
    editing_type: String(detail.editing_type ?? ""),
    raw_media_delivery: detail.raw_media_delivery ?? "",
    custom_cameras: String(detail.custom_cameras ?? ""),
    custom_extra_lighting: Boolean(detail.custom_extra_lighting),
    custom_teleprompter: Boolean(detail.custom_teleprompter),
    custom_gimbal: Boolean(detail.custom_gimbal),
    custom_notes: String(detail.custom_notes ?? ""),
    base_price: basePrice,
    discount_percentage: discountPercentage,
    deposit_required: numberValue(detail.deposit_required, defaultDeposit),
    amount_paid: numberValue(detail.amount_paid),
    invoice_notes: "",
    location_address: detail.location_address ?? "",
    distance_category: detail.distance_category ?? "",
    is_indoor_location: detail.is_indoor_location ?? null,
    has_power_supply: detail.has_power_supply ?? "",
    location_description: detail.location_description ?? "",
  };
}

const BOOKING_REQUIREMENT_EDIT_KEYS: Array<keyof EditableBookingFields> = [
  "space_type",
  "service_type",
  "setup_type",
  "confirmation_method",
  "booking_date",
  "time_slot_start",
  "time_slot_end",
  "attendees",
  "script_status",
  "script_idea",
  "script_file_name",
  "equipment_option",
  "needs_photographer",
  "needs_editing",
  "editing_type",
  "raw_media_delivery",
  "custom_cameras",
  "custom_extra_lighting",
  "custom_teleprompter",
  "custom_gimbal",
  "custom_notes",
  "location_address",
  "distance_category",
  "is_indoor_location",
  "has_power_supply",
  "location_description",
];

function hasUnsavedRequirementEdits(
  values: EditableBookingFields,
  savedValues: EditableBookingFields
): boolean {
  return BOOKING_REQUIREMENT_EDIT_KEYS.some((key) => values[key] !== savedValues[key]);
}

function pricingFromValues(values: EditableBookingFields) {
  const discountAmount = Math.round(values.base_price * Math.min(Math.max(values.discount_percentage, 0), 100)) / 100;
  return calculateBookingPricing({
    basePrice: values.base_price,
    discountAmount,
    depositRequired: values.deposit_required,
    amountPaid: values.amount_paid,
  });
}

function bookingConfirmationMessage(detail: ExpandedBookingDetail, labels: { space: string; service: string; setup: string }) {
  const timeRange = formatSlotRange12h(detail.time_slot_start?.slice(0, 5) ?? "", detail.time_slot_end?.slice(0, 5) ?? "");
  const summary = buildBookingRequirementsSummary(readBookingRequirementsSnapshot(detail));
  const selectedServices = summary.lines
    .filter((line) => ["service", "session", "setup"].includes(line.key) || line.key.startsWith("addon:"))
    .map((line) => `${line.label}: ${line.value}${line.priceText ? ` - ${line.priceText}` : ""}`)
    .join("، ");

  return [
    `مرحباً ${detail.customer_name || "عميلنا العزيز"}،`,
    "نود تأكيد تفاصيل حجزك في Outwin Studio:",
    `رقم الحجز: ${detail.booking_number ?? detail.id}`,
    `اسم العميل: ${detail.customer_name ?? "-"}`,
    `طريقة التأكيد المفضلة: ${summary.confirmationMethodText ?? confirmationMethodLabel(detail.confirmation_method)}`,
    `ملخص الحجز: ${labels.space} - ${labels.service}`,
    `الخدمات المختارة: ${selectedServices || "-"}`,
    ...(summary.sessionDetailsText ? [`تفاصيل الباقة: ${summary.sessionDetailsText}`] : []),
    `التاريخ والوقت: ${detail.booking_date ?? "-"} من ${timeRange}`,
    "برجاء تأكيد أن هذه التفاصيل مناسبة لك حتى نكمل إجراءات تأكيد الحجز.",
  ].join("\n");
}

function buildFieldGroups(
  detail: ExpandedBookingDetail,
  values: EditableBookingFields,
  labels: { space: string; service: string; setup: string },
  options: {
    spaces: { id: string; space_name_ar?: string | null }[] | undefined;
    services: { id: string; service_name_ar?: string | null }[] | undefined;
    setups: { id: string; setup_name_ar?: string | null }[] | undefined;
  }
): DisplayGroup[] {
  const pricing = pricingFromValues(values);
  const isOutdoor = values.space_type === "outdoor";
  const summary = buildBookingRequirementsSummary(readBookingRequirementsSnapshot(detail));
  const sessionName = summary.sessionLabel ?? "-";
  const sessionDetailsText = summary.sessionDetailsText ?? "-";
  const setupDisplay = labels.setup !== "-" ? labels.setup : (summary.setupLabel ?? "التجهيز الأساسي");
  const addonFields: DisplayField[] = summary.lines
    .filter((line) => line.key.startsWith("addon:"))
    .map((line) => ({
      key: line.key,
      label: line.label,
      value: `${line.value}${line.priceText ? ` - ${line.priceText}` : ""}`,
    }));
  const optionFor = (items: unknown[] | undefined, labelKey: string) =>
    items?.map((entry) => {
      const option = entry as { id: string; [key: string]: unknown };
      return { value: option.id, label: String(option[labelKey] ?? option.id) };
    }) ?? [];

  return [
    {
      title: "العميل",
      icon: "person",
      editable: true,
      fields: [
        { key: "customer_name", label: "اسم العميل", value: detail.customer_name },
        { key: "confirmation_method", label: "طريقة التأكيد", value: confirmationMethodLabel(detail.confirmation_method), editable: "confirmation_method", type: "select", options: [...CONFIRMATION_METHOD_OPTIONS] },
        { key: "customer_phone", label: "رقم الهاتف", value: detail.customer_phone },
        { key: "customer_email", label: "البريد الإلكتروني", value: primitiveDisplayValue(detail.customer_email) },
        { key: "customer_type", label: "نوع العميل", value: primitiveDisplayValue(detail.customer_type) },
      ],
    },
    {
      title: "الجلسة",
      icon: "video_camera_front",
      editable: true,
      fields: [
        { key: "space_type", label: "المساحة", value: labels.space, editable: "space_type", type: "select", options: optionFor(options.spaces, "space_name_ar") },
        { key: "service_type", label: "الخدمة", value: labels.service, editable: "service_type", type: "select", options: optionFor(options.services, "service_name_ar") },
        { key: "session_key", label: "الباقة", value: sessionName },
        { key: "session_details", label: "تفاصيل الباقة", value: sessionDetailsText },
        ...(isOutdoor ? [
          { key: "location_address", label: "عنوان الموقع", value: values.location_address, editable: "location_address", type: "text" },
          { key: "distance_category", label: "نطاق المسافة", value: values.distance_category, editable: "distance_category", type: "select", options: [
            { value: "inside_damietta", label: "داخل دمياط" },
            { value: "neighboring_gov", label: "محافظة مجاورة" },
            { value: "remote_gov", label: "محافظة بعيدة" },
          ] },
          { key: "is_indoor_location", label: "نوع الموقع", value: values.is_indoor_location === null ? "-" : values.is_indoor_location ? "داخلي" : "خارجي" },
          { key: "has_power_supply", label: "مصدر الكهرباء", value: ({ yes: "نعم", no: "لا", unsure: "غير متأكد" })[values.has_power_supply] ?? "-" },
          { key: "location_description", label: "وصف الموقع", value: values.location_description, editable: "location_description", type: "textarea" },
        ] as DisplayField[] : [
          { key: "setup_type", label: "التجهيز", value: setupDisplay, editable: "setup_type", type: "select", options: optionFor(options.setups, "setup_name_ar") },
          ...(summary.setupCode ? [{ key: "setup_code", label: "كود السيت أب", value: summary.setupCode }] : []),
        ] as DisplayField[]),
        { key: "booking_date", label: "التاريخ", value: detail.booking_date, editable: "booking_date", type: "date" },
        { key: "time_slot_start", label: "وقت البداية", value: formatSlotTime12h(detail.time_slot_start?.slice(0, 5) ?? ""), editable: "time_slot_start", type: "time" },
        { key: "time_slot_end", label: "وقت النهاية", value: formatSlotTime12h(detail.time_slot_end?.slice(0, 5) ?? ""), editable: "time_slot_end", type: "time" },
        { key: "hours_count", label: "المدة", value: durationDisplay(values) },
        { key: "attendees", label: "عدد الحضور", value: primitiveDisplayValue(detail.attendees), editable: "attendees", type: "number" },
      ],
    },
    {
      title: "الإنتاج",
      icon: "settings_video_camera",
      editable: true,
      fields: [
        { key: "script_status", label: "حالة السكريبت", value: scriptStatusDisplay(detail.script_status), editable: "script_status" },
        { key: "script_idea", label: "فكرة السكريبت", value: primitiveDisplayValue(detail.script_idea), editable: "script_idea", type: "textarea" },
        { key: "script_file_name", label: "ملف السكريبت", value: primitiveDisplayValue(detail.script_file_name), editable: "script_file_name" },
        { key: "equipment_option", label: "المعدات", value: primitiveDisplayValue(detail.equipment_option), editable: "equipment_option" },
        { key: "needs_photographer", label: "المصور", value: yesNoDisplay(detail.needs_photographer), editable: "needs_photographer", type: "checkbox" },
        { key: "needs_editing", label: "المونتاج", value: yesNoDisplay(detail.needs_editing), editable: "needs_editing", type: "checkbox" },
        { key: "editing_type", label: "نوع المونتاج", value: formatEditingDisplay(detail.editing_type), editable: "editing_type" },
        ...(!values.needs_editing ? [{
          key: "raw_media_delivery",
          label: "استلام الملفات الخام",
          value: rawMediaDeliveryLabel(values.raw_media_delivery),
          editable: "raw_media_delivery",
          type: "select",
          options: [...RAW_MEDIA_DELIVERY_OPTIONS],
        } as DisplayField] : []),
        { key: "custom_cameras", label: "الكاميرات المخصصة", value: primitiveDisplayValue(detail.custom_cameras), editable: "custom_cameras" },
        { key: "custom_extra_lighting", label: "إضاءة إضافية", value: primitiveDisplayValue(detail.custom_extra_lighting), editable: "custom_extra_lighting", type: "checkbox" },
        { key: "custom_teleprompter", label: "ملقن النص", value: primitiveDisplayValue(detail.custom_teleprompter), editable: "custom_teleprompter", type: "checkbox" },
        { key: "custom_gimbal", label: "جيمبال", value: primitiveDisplayValue(detail.custom_gimbal), editable: "custom_gimbal", type: "checkbox" },
        { key: "custom_notes", label: "ملاحظات الإنتاج", value: primitiveDisplayValue(detail.custom_notes), editable: "custom_notes", type: "textarea" },
        ...addonFields,
      ],
    },
    {
      title: "التسعير والفاتورة",
      icon: "receipt_long",
      editable: true,
      fields: [
        { key: "base_price", label: "السعر الأساسي", value: money(values.base_price), editable: "base_price", type: "number" },
        { key: "discount_percentage", label: "نسبة الخصم (%)", value: `${values.discount_percentage}%`, editable: "discount_percentage", type: "number" },
        { key: "total_amount", label: "الإجمالي بعد الخصم", value: money(pricing.totalAmount) },
        { key: "deposit_required", label: "العربون المطلوب", value: money(values.deposit_required), editable: "deposit_required", type: "number" },
        { key: "amount_paid", label: "المبلغ المدفوع", value: money(values.amount_paid), editable: "amount_paid", type: "number" },
        { key: "balance_due", label: "المتبقي", value: money(pricing.balanceDue) },
        { key: "booking_invoice", label: "الفاتورة", value: detail.displayMetadata.bookingInvoiceNumber ?? "-" },
        { key: "invoice_notes", label: "ملاحظات الفاتورة", value: "-", editable: "invoice_notes", type: "textarea" },
      ],
    },
  ];
}

export function buildBookingFieldGroups(
  detail: ExpandedBookingDetail,
  labels: { space: string; service: string; setup: string }
): DisplayGroup[] {
  return buildFieldGroups(detail, editableDefaults(detail), labels, {
    spaces: undefined,
    services: undefined,
    setups: undefined,
  });
}

function FieldView({ field, groupEditable, editing, values, onChange }: {
  field: DisplayField;
  groupEditable: boolean;
  editing: boolean;
  values: EditableBookingFields;
  onChange: (key: keyof EditableBookingFields, value: string | number | boolean) => void;
}) {
  const editableKey = field.editable;
  const canEdit = editing && groupEditable && editableKey;
  const isSessionField = field.key === "session_key" || field.key === "session_details";

  return (
    <div className={`bg-studio-surface-container-low rounded-xl p-3 border border-studio-outline-variant/50 min-w-0 ${isSessionField ? "min-h-[4.5rem]" : ""}`} data-testid={`booking-field-${field.key}`}>
      <label className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant block mb-1">{field.label}</label>
      {canEdit && field.type === "checkbox" ? (
        <label className="inline-flex items-center gap-2 text-studio-on-surface">
          <input type="checkbox" checked={Boolean(values[editableKey])} onChange={(event) => onChange(editableKey, event.target.checked)} />
          {Boolean(values[editableKey]) ? "نعم" : "لا"}
        </label>
      ) : canEdit && field.type === "select" ? (
        <select value={String(values[editableKey] ?? "")} onChange={(event) => onChange(editableKey, event.target.value)} className="w-full rounded-lg border border-studio-outline-variant bg-studio-surface-container-high px-3 py-2 text-studio-on-surface focus:border-studio-primary focus:outline-none">
          <option value="">غير محدد</option>
          {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : canEdit && field.type === "textarea" ? (
        <textarea value={String(values[editableKey] ?? "")} rows={3} onChange={(event) => onChange(editableKey, event.target.value)} className="w-full rounded-lg border border-studio-outline-variant bg-studio-surface-container-high px-3 py-2 text-studio-on-surface focus:border-studio-primary focus:outline-none" />
      ) : canEdit ? (
        <input value={String(values[editableKey] ?? "")} type={field.type === "number" ? "number" : field.type === "date" ? "date" : field.type === "time" ? "time" : "text"} min={field.type === "number" ? 0 : undefined} max={editableKey === "discount_percentage" ? 100 : undefined} step={field.type === "number" ? "0.01" : undefined} onChange={(event) => onChange(editableKey, field.type === "number" ? Number(event.target.value) : event.target.value)} className="w-full rounded-lg border border-studio-outline-variant bg-studio-surface-container-high px-3 py-2 text-studio-on-surface focus:border-studio-primary focus:outline-none" />
      ) : (
        <p className={`font-studio-body-md text-studio-body-md text-studio-on-surface ${isSessionField ? "whitespace-normal break-words leading-7" : "truncate"}`}>{field.value}</p>
      )}
    </div>
  );
}

function FieldGroupView({ group, editing, values, onChange }: {
  group: DisplayGroup;
  editing: boolean;
  values: EditableBookingFields;
  onChange: (key: keyof EditableBookingFields, value: string | number | boolean) => void;
}) {
  return (
    <section data-testid={`booking-field-group-${group.title.toLowerCase().replace(/\s+/g, "-")}`}>
      <div className="flex items-center gap-2 mb-3">
        <span className="material-symbols-outlined text-studio-primary text-[18px]">{group.icon}</span>
        <h3 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface font-semibold">{group.title}</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {group.fields.map((field) => <FieldView key={String(field.key)} field={field} groupEditable={group.editable} editing={editing} values={values} onChange={onChange} />)}
      </div>
    </section>
  );
}

export function BookingDetailModal({ bookingId, onClose }: BookingDetailModalProps) {
  const router = useRouter();
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editValues, setEditValues] = useState<EditableBookingFields | null>(null);

  const key = bookingId ? bookingId.replace(/^#/, "") : null;
  const { openInvoiceAsync, isOpeningInvoice } = useInvoices();
  const { spaces } = useSpace();
  const { services } = useService();
  const { setups } = useSetups();
  const { canManageStudio: canManageBooking } = useCurrentProfile();
  const { data: detail, isLoading, isError, error, refetch } = useBookingDetail(bookingId);

  useEffect(() => {
    if (detail) {
      setEditValues(editableDefaults(detail));
    }
  }, [detail]);

  const labels = useMemo(() => {
    if (!detail) return { space: "-", service: "-", setup: "-" };
    const resolvedSetup = resolveLabel(setups, detail.setup_type, "setup_name_ar");
    const setupName = resolvedSetup !== "-" ? formatSetupDisplay(resolvedSetup) : formatSetupDisplay(detail.setup_type);
    return {
      space: detail.displayMetadata.spaceLabel || formatSpaceDisplay(detail.space_type),
      service: detail.displayMetadata.serviceLabel || resolveLabel(services, detail.service_type, "service_name_ar"),
      setup: setupName,
    };
  }, [detail, services, setups]);

  if (!bookingId || !key) return null;

  if (statusModalOpen) return <BookingStatusModal open onClose={() => setStatusModalOpen(false)} bookingId={key} />;

  const canContactCustomer = isValidWhatsAppPhone(detail?.customer_phone);
  const readOnly = !canManageBooking || !detail;
  const hasUnsavedRequirementChanges = detail && editValues
    ? hasUnsavedRequirementEdits(editValues, editableDefaults(detail))
    : false;
  const fieldGroups = detail && editValues ? buildFieldGroups(detail, editValues, labels, { spaces, services, setups }) : [];

  const updateEditValue = (field: keyof EditableBookingFields, value: string | number | boolean) => {
    setEditValues((current) => (current ? { ...current, [field]: value } : current));
  };

  const saveChanges = async () => {
    if (!canManageBooking || !detail || !editValues) return;
    const durationHours = bookingDurationHours(editValues);
    if (durationHours <= 0) {
      toast.error("وقت نهاية الحجز يجب أن يكون بعد وقت البداية.");
      return;
    }
    const pricing = pricingFromValues(editValues);
    setSaving(true);
    try {
      const sessionResult = await updateBookingAction({
        id: key,
        updates: {
          space: editValues.space_type,
          service: editValues.service_type,
          setup: editValues.setup_type,
          location_address: editValues.location_address || null,
          distance_category: editValues.distance_category || null,
          is_indoor_location: editValues.is_indoor_location,
          has_power_supply: editValues.has_power_supply || null,
          location_description: editValues.location_description || null,
          date: editValues.booking_date,
          timeStart: editValues.time_slot_start,
          timeEnd: editValues.time_slot_end,
          duration: durationHours,
          attendees: Number(editValues.attendees),
          confirmation_method: editValues.confirmation_method || "whatsapp",
          is_manual: detail.is_manual,
          script_status: editValues.script_status || null,
          script_idea: editValues.script_idea || null,
          script_file_name: editValues.script_file_name || null,
          equipment_option: editValues.equipment_option || null,
          needs_photographer: editValues.needs_photographer,
          needs_editing: editValues.needs_editing,
          editing_type: editValues.editing_type || null,
          raw_media_delivery: editValues.needs_editing ? null : editValues.raw_media_delivery || null,
          custom_cameras: editValues.custom_cameras || null,
          custom_extra_lighting: editValues.custom_extra_lighting,
          custom_teleprompter: editValues.custom_teleprompter,
          custom_gimbal: editValues.custom_gimbal,
          custom_notes: editValues.custom_notes || null,
          base_price: pricing.basePrice,
          discount_amount: pricing.discountAmount,
          deposit_required: pricing.depositRequired,
          amount_paid: pricing.amountPaid,
        },
      });
      if (!sessionResult.success) {
        toast.error(sessionResult.error ?? "تعذر حفظ تعديلات الحجز الآن.");
        return;
      }

      toast.success("تم حفظ تعديلات الحجز");
      setEditing(false);
      refetch();
    } catch (error) {
      console.error("UPDATE BOOKING DETAIL ERROR:", error);
      toast.error("تعذر حفظ تعديلات الحجز الآن.");
    } finally {
      setSaving(false);
    }
  };

  const openInvoice = async () => {
    if (!detail || !key) return;

    if (detail.displayMetadata.bookingInvoiceId) {
      router.push(`/invoices/${detail.displayMetadata.bookingInvoiceId}/preview`);
      return;
    }

    if (!canManageBooking || !editValues) return;

    if (hasUnsavedRequirementChanges) {
      toast.error("احفظ تعديلات متطلبات الحجز أولاً قبل فتح أو تحديث الفاتورة.");
      return;
    }

    try {
      const pricing = pricingFromValues(editValues);

      const invoice = await openInvoiceAsync({
        booking_id: key,
        base_price: pricing.basePrice,
        discount_amount: pricing.discountAmount || 0,
        total_amount: pricing.totalAmount,
        deposit_required: pricing.depositRequired || 0,
        amount_paid: pricing.amountPaid || 0,
        balance_due: pricing.balanceDue || pricing.totalAmount,
        discount: editValues.discount_percentage || 0,
        amount: pricing.totalAmount,
        notes: editValues.invoice_notes || "",
        existingInvoiceId: detail.displayMetadata.bookingInvoiceId,
      });

      await refetch();
      router.push(`/invoices/${invoice.id}/preview`);
    } catch (error) {
      console.error("OPEN BOOKING INVOICE ERROR:", error);
      toast.error(error instanceof Error ? error.message : "تعذر فتح الفاتورة الآن.");
    }
  };

  const contactCustomer = () => {
    if (!canManageBooking || !detail || !canContactCustomer) return;
    window.open(buildWaMeLink(detail.customer_phone, bookingConfirmationMessage(detail, labels)), "_blank", "noopener,noreferrer");
  };

  return (
    <div role="button" tabIndex={0} aria-label="إغلاق تفاصيل الحجز" className="fixed inset-0 z-[200] flex items-center justify-center bg-studio-surface/80 backdrop-blur-md p-4" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }} onKeyDown={(event) => { if (event.key === "Escape") onClose(); }}>
      <div className="bg-studio-surface-container border border-studio-outline-variant shadow-2xl rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">

        {/* header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-studio-outline-variant shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-studio-primary/10 flex items-center justify-center shrink-0"><span className="material-symbols-outlined text-studio-primary text-[20px]">event_note</span></div>
            <div className="min-w-0">
              <h2 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface font-bold leading-none">تفاصيل الحجز</h2>
              <span className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant truncate block">{detail?.booking_number ?? `#${key}`}</span>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-studio-on-surface-variant hover:text-studio-error hover:bg-studio-error/10 transition-colors" aria-label="إغلاق"><span className="material-symbols-outlined text-[20px]">close</span></button>
        </div>

        <div className="flex-1 overflow-y-auto studio-scrollbar pb-28">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 text-studio-on-surface-variant gap-3"><span className="material-symbols-outlined text-4xl animate-spin opacity-50">progress_activity</span><p className="font-studio-body-md text-studio-body-md">جار جلب تفاصيل الحجز...</p></div>
          ) : isError ? (
            <div role="alert" className="flex flex-col items-center justify-center py-16 text-studio-on-surface-variant gap-3">
              <span className="material-symbols-outlined text-4xl opacity-40">error</span>
              <p className="font-studio-body-md text-studio-body-md">تعذر تحميل تفاصيل الحجز. تحقق من الاتصال وحاول مرة أخرى.</p>
              {error instanceof Error && <p className="max-w-xl text-center text-xs opacity-70" dir="auto">{error.message}</p>}
              <button type="button" onClick={() => refetch()} className="rounded-xl border border-studio-outline-variant px-4 py-2 text-sm text-studio-on-surface hover:bg-studio-surface-container-high">إعادة المحاولة</button>
            </div>
          ) : !detail || !editValues ? (
            <div className="flex flex-col items-center justify-center py-16 text-studio-on-surface-variant gap-3"><span className="material-symbols-outlined text-4xl opacity-40">search_off</span><p className="font-studio-body-md text-studio-body-md">لم يتم العثور على تفاصيل الحجز.</p></div>
          ) : (
            <div className="p-6 space-y-6" data-testid="booking-detail-dynamic-fields">
              {fieldGroups.map((group) => <FieldGroupView key={group.title} group={group} editing={editing} values={editValues} onChange={updateEditValue} />)}
            </div>
          )}
        </div>

        <BookingBottomBar
          isEditing={editing}
          readOnly={readOnly}
          editDisabled={!detail}
          saveDisabled={!editValues || saving}
          contactDisabled={!canManageBooking || !canContactCustomer}
          invoiceDisabled={
            (!detail?.displayMetadata.bookingInvoiceId && !canManageBooking) ||
            (!detail?.displayMetadata.bookingInvoiceId && (detail?.displayMetadata.statusKey === "cancelled" || detail?.displayMetadata.statusKey === "expired"))
          }
          invoiceButtonLabel={detail?.displayMetadata.bookingInvoiceId ? "عرض الفاتورة" : "إصدار الفاتورة"}
          onEditClick={() => setEditing(true)}
          onSaveClick={saveChanges}
          onCancelEditClick={() => { if (detail) setEditValues(editableDefaults(detail)); setEditing(false); }}
          onViewInvoiceClick={openInvoice}
          onContactClick={contactCustomer}
          onStatusClick={() => setStatusModalOpen(true)}
        />
        {isOpeningInvoice && <div className="px-6 py-2 text-sm text-studio-on-surface-variant border-t border-studio-outline-variant">جار تحديث وفتح الفاتورة...</div>}
      </div>
    </div>
  );
}
