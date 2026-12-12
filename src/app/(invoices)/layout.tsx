import "@/app/[locale]/globals.css";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { Toaster } from "sonner";
import { fetchUser } from "@/lib/supabase/services/auth/user/fetch-user.service";
import { fetchProfile } from "@/lib/supabase/services/auth/user/fetch-profile.service";
import { canAccessStudioDashboard } from "@/lib/studio-admin/permissions";
import { routing } from "@/i18n/routing";
import { AppProvider } from "@/shared/providers/AppProvider";

export default async function InvoiceLayout({ children }: { children: ReactNode }) {
  const user = await fetchUser();
  if (!user) redirect(`/${routing.defaultLocale}/login`);
  const profile = await fetchProfile(user.id);
  if (!profile || !canAccessStudioDashboard(profile.role)) redirect(`/${routing.defaultLocale}/unauthorized`);

  const messages = await getMessages({ locale: routing.defaultLocale });

  return (
    <NextIntlClientProvider locale={routing.defaultLocale} messages={messages}>
      <AppProvider profile={profile}>
        {children}
        <Toaster richColors position="top-center" />
      </AppProvider>
    </NextIntlClientProvider>
  );
}
