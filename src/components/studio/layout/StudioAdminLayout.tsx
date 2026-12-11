import "@/app/studio/(dashboard)/studio-admin.css";
import type { ReactNode } from "react";
import { AdminSidebar } from "./AdminSidebar";
import { AdminTopbar } from "./AdminTopbar";
import { fetchUser } from "@/lib/supabase/services/auth/user/fetch-user.service";
import { fetchProfile } from "@/lib/supabase/services/auth/user/fetch-profile.service";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { canAccessStudioDashboard } from "@/lib/studio-admin/permissions";
import { routing } from "@/i18n/routing";

export default async function StudioAdminLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  const user = await fetchUser();
  if (!user) {
    redirect(`/${routing.defaultLocale}/login`);
  }

  const profile = await fetchProfile(user.id);

  if (!profile || !canAccessStudioDashboard(profile.role)) {
    redirect(`/${routing.defaultLocale}/unauthorized`);
  }

  return (
    <div
      dir={locale === "ar" ? "rtl" : "ltr"}
      lang={locale}
      className={`${locale === "ar" ? "studio-font-ping" : "font-english"} dark bg-studio-background text-studio-on-surface font-studio-body-md h-screen overflow-hidden selection:bg-studio-primary selection:text-studio-on-primary`}
    >
      <AdminSidebar />
      <AdminTopbar profile={profile} />
      <div className="md:mr-studio_sidebar_width h-full flex flex-col">
        <main className="mt-studio_topbar_height flex-1 overflow-y-auto pb-10">
          {children}
        </main>
      </div>
    </div>
  );
}
