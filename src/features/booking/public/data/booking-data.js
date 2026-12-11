import {
  MicIcon, VideoIcon, BrandIcon, ProductIcon, InterviewIcon
} from "@/features/studio/shared/icons";

// Booking form data types and constants

export const SERVICES_LIST = [
  { id: "video", label: "ريلز ومحتوى سوشيال", icon: <VideoIcon className="w-6 h-6 text-[var(--color-accent)]" /> },
  { id: "podcast", label: "بودكاست", icon: <MicIcon className="w-6 h-6 text-[var(--color-accent)]" /> },
  { id: "product", label: "تصوير منتجات", icon: <ProductIcon className="w-6 h-6 text-[var(--color-accent)]" /> },
  { id: "interview", label: "مقابلات وبرامج حوارية", icon: <InterviewIcon className="w-6 h-6 text-[var(--color-accent)]" /> },
  { id: "brand", label: "إعلان تجاري", icon: <BrandIcon className="w-6 h-6 text-[var(--color-accent)]" /> },
];

// Mock: days that are unavailable (fully booked)
export const BLOCKED_DATES = [
  "2026-07-22", "2026-07-25", "2026-07-28",
];

export const STEPS = [
  { id: 0, title: "نوع الحجز" },
  { id: 101, title: "نوع الإيجار" },
  { id: 102, title: "معدات المصور" },
  { id: 1, label: "المساحة" },
  { id: 2, label: "الخدمة" },
  { id: 3, label: "الباقة" },
  { id: 301, label: "السيت أب" },
  { id: 4, label: "السيت أب المخصص" },
  { id: 5, label: "السكريبت" },
  { id: 6, label: "التوقيت" },
  { id: 7, label: "عدد الأفراد" },
  { id: 9, label: "الإضافات" },
  { id: 10, label: "التأكيد" },
];

export const INITIAL_FORM = {
  customer_type: "",
  photographer_rental_type: "",
  photographer_equipments: [],

  space: "",
  service: "",
  session: "",
  session_price: 0,
  setup: "",
  location_address: "",
  location_maps_url: "",
  distance_category: null,
  is_indoor_location: null,
  has_power_supply: null,
  location_description: "",

  attendees: 1,

  date: "",

  // Time range
  timeStart: "",
  timeEnd: "",

  duration: 1,

  customer_name: "",
  confirmation_method: "whatsapp",
  customer_phone: "",
  customer_email: "",

  is_manual: false,

  script_status: "",
  script_idea: "",
  script_file_name: "",
  script_file_url: "",
  script_file_path: "",

  equipment_option: "",
  needs_photographer: "",
  needs_editing: "",
  editing_type: "",
  raw_media_delivery: null,

  custom_cameras: "",
  custom_extra_lighting: false,
  custom_teleprompter: false,
  custom_gimbal: false,
  custom_notes: "",
};
