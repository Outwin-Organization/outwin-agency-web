interface CustomSetting {
  label: string;
  value: string | number | boolean;
}

interface BookingCustomSettingsCardProps {
  settings: CustomSetting[];
  notes?: string;
}

export function BookingCustomSettingsCard({
  settings,
  notes,
}: BookingCustomSettingsCardProps) {
  return (
    <div className="col-span-12 lg:col-span-6 bg-studio-surface-container rounded-xl p-6 border border-studio-outline-variant shadow-sm">
      <div className="flex items-center gap-3 mb-6 border-b border-studio-outline-variant pb-4">
        <span className="material-symbols-outlined text-studio-primary text-3xl">tune</span>
        <h3 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface">
          إعدادات مخصصة
        </h3>
      </div>
      <ul className="space-y-4">
        {settings.map((s) => (
          <li
            key={s.label}
            className="flex justify-between items-center py-2 border-b border-studio-outline-variant/30 last:border-0"
          >
            <span className="text-studio-on-surface-variant font-studio-body-lg text-studio-body-lg">
              {s.label}
            </span>
            {typeof s.value === "boolean" ? (
              <span
                className={`material-symbols-outlined ${
                  s.value ? "text-studio-tertiary" : "text-studio-outline-variant"
                }`}
              >
                {s.value ? "check_circle" : "cancel"}
              </span>
            ) : (
              <span className="bg-studio-surface-container-high px-4 py-1 rounded border border-studio-outline-variant font-studio-title-lg text-studio-title-lg text-studio-primary">
                {s.value}
              </span>
            )}
          </li>
        ))}
      </ul>
      {notes && (
        <div className="mt-6 bg-studio-surface-container-low p-4 rounded-lg border border-studio-outline-variant/50">
          <p className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant mb-2">
            ملاحظات العميل للإعداد
          </p>
          <p className="font-studio-body-md text-studio-body-md text-studio-on-surface leading-relaxed">
            {notes}
          </p>
        </div>
      )}
    </div>
  );
}
