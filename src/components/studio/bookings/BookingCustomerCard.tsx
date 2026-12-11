import type { ReactNode } from "react";
import { buildWaMeLink } from "@/lib/studio-admin/whatsapp";

interface InfoRowProps {
  label: string;
  children: ReactNode;
}

function InfoRow({ label, children }: InfoRowProps) {
  return (
    <div>
      <p className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant mb-1">
        {label}
      </p>
      <div className="font-studio-body-lg text-studio-body-lg text-studio-on-surface">
        {children}
      </div>
    </div>
  );
}

interface BookingCustomerCardProps {
  name: string;
  phone: string;
  email: string;
  company?: string;
  totalBookings?: number;
}

export function BookingCustomerCard({
  name,
  phone,
  email,
  company,
  totalBookings,
}: BookingCustomerCardProps) {
  return (
    <div className="col-span-12 lg:col-span-4 bg-studio-surface-container rounded-xl p-6 border border-studio-outline-variant shadow-sm relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-br from-studio-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="flex items-center gap-3 mb-6 border-b border-studio-outline-variant pb-4">
        <span className="material-symbols-outlined text-studio-primary text-3xl">person</span>
        <h3 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface">
          بيانات العميل
        </h3>
      </div>
      <div className="space-y-4">
        <InfoRow label="الاسم الكامل">{name}</InfoRow>
        <InfoRow label="رقم الواتساب">
          <a
            className="text-studio-primary hover:text-studio-tertiary flex items-center gap-2 transition-colors"
            href={buildWaMeLink(phone)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="material-symbols-outlined text-xl">forum</span>
            {phone}
          </a>
        </InfoRow>
        <InfoRow label="البريد الإلكتروني">{email}</InfoRow>
        {company && <InfoRow label="الشركة / المؤسسة">{company}</InfoRow>}
        {totalBookings !== undefined && (
          <InfoRow label="إجمالي الحجوزات">
            <span className="text-studio-primary font-bold">{totalBookings}</span>
          </InfoRow>
        )}
      </div>
    </div>
  );
}
