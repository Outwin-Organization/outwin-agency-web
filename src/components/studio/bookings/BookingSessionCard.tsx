import type { ReactNode } from "react";

interface SessionField {
  label: string;
  icon?: string;
  value: ReactNode;
  chip?: boolean;
}

interface BookingSessionCardProps {
  space: string;
  service: string;
  setupType: string;
  dateTime: string;
  hours: number;
  persons?: number;
}

export function BookingSessionCard({
  space,
  service,
  setupType,
  dateTime,
  hours,
  persons,
}: BookingSessionCardProps) {
  const fields: SessionField[] = [
    {
      label: "المساحة المحجوزة",
      icon: "mic",
      value: space,
    },
    {
      label: "نوع الخدمة",
      value: service,
    },
    {
      label: "نوع الإعداد (Setup)",
      value: setupType,
      chip: true,
    },
    {
      label: "التاريخ والوقت",
      icon: "event",
      value: dateTime,
    },
    {
      label: "عدد الساعات",
      icon: "schedule",
      value: `${hours} ساعات`,
    },
    ...(persons !== undefined
      ? [{ label: "عدد الأشخاص", icon: "group", value: `${persons} أفراد` }]
      : []),
  ];

  return (
    <div className="col-span-12 lg:col-span-8 bg-studio-surface-container rounded-xl p-6 border border-studio-outline-variant shadow-sm">
      <div className="flex items-center gap-3 mb-6 border-b border-studio-outline-variant pb-4">
        <span className="material-symbols-outlined text-studio-primary text-3xl">
          video_camera_front
        </span>
        <h3 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface">
          تفاصيل الجلسة
        </h3>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
        {fields.map((f) => (
          <div
            key={f.label}
            className="bg-studio-surface-container-low p-4 rounded-lg border border-studio-outline-variant/50"
          >
            <p className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant mb-2">
              {f.label}
            </p>
            {f.chip ? (
              <span className="bg-studio-primary-container text-studio-on-primary-container px-3 py-1 rounded-md font-studio-label-md text-studio-label-md">
                {f.value}
              </span>
            ) : f.icon ? (
              <div className="flex items-center gap-2 text-studio-on-surface">
                <span className="material-symbols-outlined text-lg">{f.icon}</span>
                <span className="font-studio-title-lg text-studio-title-lg">{f.value}</span>
              </div>
            ) : (
              <p className="font-studio-title-lg text-studio-title-lg text-studio-on-surface">
                {f.value}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
