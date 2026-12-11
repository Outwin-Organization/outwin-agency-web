"use client";

import { useState } from "react";
import { useCurrentProfile } from "@/features/auth/hooks/useCurrentProfile";

const TEAM = [
  { name: "سارة محمد", email: "sarah@outwin.studio", role: "مدير استوديو", roleClass: "bg-studio-secondary-container/50 text-studio-secondary border border-studio-secondary/20", assigned: "-", status: "نشط", statusClass: "bg-studio-tertiary-container/20 text-studio-tertiary border border-studio-tertiary/30", clickable: false },
  { name: "عمر عبدالله", email: "omar@outwin.studio", role: "مدير حسابات", roleClass: "bg-studio-primary-container/30 text-studio-primary-fixed border border-studio-primary/20", assigned: "24", status: "نشط", statusClass: "bg-studio-tertiary-container/20 text-studio-tertiary border border-studio-tertiary/30", clickable: true },
  { name: "طارق زياد", email: "tariq@outwin.studio", role: "إدارة", roleClass: "bg-studio-surface-variant text-studio-on-surface-variant border border-studio-outline-variant", assigned: "-", status: "معطّل", statusClass: "bg-studio-surface-variant text-studio-on-surface-variant border border-studio-outline-variant", clickable: false, disabled: true },
];

const ASSIGNED_CLIENTS = [
  { name: "شركة التقنية المتقدمة", lastContact: "منذ يومين" },
  { name: "مؤسسة الأفق للتجارة", lastContact: "اليوم" },
  { name: "مجموعة الرائد", lastContact: "منذ أسبوع" },
  { name: "وكالة الإبداع", lastContact: "منذ 3 أيام" },
];

export default function SettingsPage() {
  const { canManageStudio } = useCurrentProfile();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="p-studio_container_padding">
      <div className="max-w-7xl mx-auto space-y-studio_stack_lg">
        <div className="flex justify-between items-end border-b border-studio-outline-variant pb-4">
          <div>
            <h2 className="font-studio-headline-lg text-studio-headline-lg text-studio-on-surface mb-2">الإعدادات وإدارة الفريق</h2>
            <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant">
              إدارة أعضاء الفريق، الصلاحيات، وإعدادات الحساب الشخصي.
            </p>
          </div>
        </div>

        <section className="space-y-studio_stack_md">
          <div className="flex justify-between items-center">
            <h3 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-studio-primary">groups</span>
              أعضاء الفريق
            </h3>
            {canManageStudio && <button className="bg-studio-primary hover:bg-studio-primary-container text-studio-on-primary px-4 py-2 rounded-md font-studio-label-md text-studio-label-md transition-colors flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">person_add</span>
              دعوة عضو جديد
            </button>}
          </div>
          <div className="bg-studio-surface-container/60 backdrop-blur-md border border-studio-outline-variant rounded-xl overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-studio-surface-container-high border-b border-studio-outline-variant text-studio-on-surface-variant font-studio-label-md text-studio-label-md">
                  <tr>
                    <th className="py-4 px-6 font-medium">الاسم</th>
                    <th className="py-4 px-6 font-medium">البريد الإلكتروني</th>
                    <th className="py-4 px-6 font-medium">الدور</th>
                    <th className="py-4 px-6 font-medium text-center">العملاء المسندين</th>
                    <th className="py-4 px-6 font-medium">الحالة</th>
                    <th className="py-4 px-6 font-medium text-left">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-studio-outline-variant font-studio-body-md text-studio-body-md text-studio-on-surface">
                  {TEAM.map((m) => (
                    <tr
                      key={m.email}
                      onClick={m.clickable ? () => setDrawerOpen(true) : undefined}
                      onKeyDown={
                        m.clickable
                          ? (e) => {
                              if (e.key === "Enter" || e.key === " ") setDrawerOpen(true);
                            }
                          : undefined
                      }
                      role={m.clickable ? "button" : undefined}
                      tabIndex={m.clickable ? 0 : undefined}
                      className={`hover:bg-studio-surface-container transition-colors ${m.clickable ? "cursor-pointer group" : ""} ${m.disabled ? "opacity-70" : ""}`}
                    >
                      <td className="py-4 px-6 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-studio-surface-variant flex items-center justify-center text-studio-on-surface-variant">
                          <span className="material-symbols-outlined text-[18px]">person</span>
                        </div>
                        <span className={`font-medium ${m.clickable ? "group-hover:text-studio-primary transition-colors" : ""}`}>{m.name}</span>
                      </td>
                      <td className="py-4 px-6 text-studio-on-surface-variant">{m.email}</td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${m.roleClass}`}>{m.role}</span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        {m.assigned === "-" ? (
                          <span className="text-studio-on-surface-variant">-</span>
                        ) : (
                          <span className="font-bold text-studio-on-surface group-hover:text-studio-primary transition-colors underline decoration-dashed underline-offset-4">
                            {m.assigned}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${m.statusClass}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {m.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-left">
                        {canManageStudio && <button
                          onClick={(e) => e.stopPropagation()}
                          className="text-studio-on-surface-variant hover:text-studio-primary transition-colors p-1"
                        >
                          <span className="material-symbols-outlined text-lg">edit</span>
                        </button>}
                        {canManageStudio && <button
                          onClick={(e) => e.stopPropagation()}
                          className="text-studio-on-surface-variant hover:text-studio-error transition-colors p-1"
                        >
                          <span className="material-symbols-outlined text-lg">{m.disabled ? "settings_backup_restore" : "delete"}</span>
                        </button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="space-y-studio_stack_md pt-8 border-t border-studio-outline-variant/50">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-studio-tertiary">manage_accounts</span>
            <h3 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface">إعدادات الحساب الشخصي</h3>
          </div>
          <fieldset disabled={!canManageStudio} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-studio-surface-container/60 backdrop-blur-md border border-studio-outline-variant p-6 rounded-xl space-y-4">
              <h4 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface text-base">تغيير كلمة المرور</h4>
              <div className="space-y-3">
                <div>
                  <label htmlFor="current-password" className="block text-sm font-medium text-studio-on-surface-variant mb-1">
                    كلمة المرور الحالية
                  </label>
                  <input
                    id="current-password"
                    type="password"
                    placeholder="••••••••"
                    className="w-full bg-studio-surface-container-high border border-studio-outline-variant rounded-md py-2 px-3 text-studio-on-surface focus:ring-1 focus:ring-studio-primary focus:border-studio-primary transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="new-password" className="block text-sm font-medium text-studio-on-surface-variant mb-1">
                    كلمة المرور الجديدة
                  </label>
                  <input
                    id="new-password"
                    type="password"
                    placeholder="أدخل كلمة المرور الجديدة"
                    className="w-full bg-studio-surface-container-high border border-studio-outline-variant rounded-md py-2 px-3 text-studio-on-surface focus:ring-1 focus:ring-studio-primary focus:border-studio-primary transition-colors"
                  />
                </div>
                <button className="mt-2 text-studio-primary text-sm font-medium hover:text-studio-primary-fixed transition-colors">حفظ التغييرات</button>
              </div>
            </div>

            <div className="bg-studio-surface-container/60 backdrop-blur-md border border-studio-outline-variant p-6 rounded-xl space-y-6">
              <h4 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface text-base">التفضيلات</h4>
              <div>
                <span className="block text-sm font-medium text-studio-on-surface-variant mb-2">لغة الواجهة (Language Preference)</span>
                <div role="radiogroup" aria-label="لغة الواجهة" className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input defaultChecked className="text-studio-primary" name="lang" type="radio" />
                    <span className="text-studio-on-surface">عربي</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer opacity-50">
                    <input disabled className="text-studio-primary" name="lang" type="radio" />
                    <span className="text-studio-on-surface">English (Coming Soon)</span>
                  </label>
                </div>
              </div>
              <div className="h-px w-full bg-studio-outline-variant/50" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-studio-on-surface">إشعارات البريد الإلكتروني</p>
                  <p className="text-xs text-studio-on-surface-variant mt-1">تلقي تحديثات الحجوزات والفواتير على بريدك الشخصي.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer" aria-label="تفعيل إشعارات البريد الإلكتروني">
                  <input defaultChecked type="checkbox" className="sr-only peer" />
                  <div className="w-11 h-6 bg-studio-surface-variant peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-studio-on-primary after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-studio-primary" />
                </label>
              </div>
            </div>
          </fieldset>
        </section>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50">
          <div
            role="button"
            tabIndex={0}
            aria-label="إغلاق"
            className="absolute inset-0 bg-studio-background/80 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setDrawerOpen(false);
            }}
          />
          <div className="absolute top-0 left-0 w-full md:w-[400px] h-full bg-studio-surface-container border-r border-studio-outline-variant shadow-2xl flex flex-col">
            <div className="p-6 border-b border-studio-outline-variant flex justify-between items-center bg-studio-surface-container-high">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-studio-surface-variant flex items-center justify-center text-studio-on-surface-variant">
                  <span className="material-symbols-outlined">person</span>
                </div>
                <div>
                  <h3 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface text-base">عمر عبدالله</h3>
                  <p className="font-studio-label-md text-studio-label-md text-studio-primary">العملاء المسندين (24)</p>
                </div>
              </div>
              <button
                className="text-studio-on-surface-variant hover:bg-studio-surface-variant p-2 rounded-full transition-colors"
                onClick={() => setDrawerOpen(false)}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4 studio-scrollbar">
              <div className="bg-studio-surface-variant/50 p-4 rounded-lg border border-studio-outline-variant/50 flex flex-col gap-3 mb-6">
                <span className="text-xs text-studio-on-surface-variant">إجراء جماعي</span>
                <div className="flex gap-2">
                  <select className="flex-1 bg-studio-surface-container-high border border-studio-outline-variant rounded-md py-1.5 px-3 text-sm text-studio-on-surface focus:ring-1 focus:ring-studio-primary focus:border-studio-primary">
                    <option value="">إعادة توزيع الكل إلى...</option>
                    <option value="sarah">سارة محمد (مدير استوديو)</option>
                  </select>
                  <button className="bg-studio-surface-bright border border-studio-outline-variant hover:border-studio-primary text-studio-on-surface px-3 py-1.5 rounded-md text-sm transition-colors">
                    تطبيق
                  </button>
                </div>
              </div>
              {ASSIGNED_CLIENTS.map((c) => (
                <div
                  key={c.name}
                  className="group flex items-center justify-between p-3 rounded-lg border border-transparent hover:border-studio-outline-variant hover:bg-studio-surface-container-high transition-colors"
                >
                  <div>
                    <p className="font-medium text-sm text-studio-on-surface">{c.name}</p>
                    <p className="text-xs text-studio-on-surface-variant">اخر تواصل: {c.lastContact}</p>
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <select className="bg-studio-surface border border-studio-outline-variant rounded text-xs text-studio-on-surface-variant py-1 px-2 focus:ring-1 focus:ring-studio-primary">
                      <option value="">إعادة تعيين</option>
                      <option value="sarah">سارة محمد</option>
                    </select>
                  </div>
                </div>
              ))}
              <div className="text-center pt-4">
                <p className="text-xs text-studio-on-surface-variant">يتم عرض 4 من أصل 24</p>
                <button className="text-studio-primary text-xs mt-2 hover:underline">عرض المزيد</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
