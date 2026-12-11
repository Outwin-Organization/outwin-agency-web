import "@/app/[locale]/globals.css";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/classic/theme.css";
import "@fullcalendar/react/themes/classic/palette.css";
import { type ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { fetchUser } from "@/lib/supabase/services/auth/user/fetch-user.service";
import { fetchProfile } from "@/lib/supabase/services/auth/user/fetch-profile.service";
import { AppProvider } from "@/shared/providers/AppProvider";

export default async function StudioRootLayout({ children }: { children: ReactNode }) {
  const user = await fetchUser();
  const profile = user ? await fetchProfile(user.id) : null;

  const messages = await getMessages({ locale: "ar" });

  return (
    <NextIntlClientProvider locale="ar" messages={messages}>
      <AppProvider profile={profile}>
        <div lang="ar" dir="rtl" className="studio-font-ping bg-black text-white min-h-screen flex flex-col">
          <div className="flex-1">
            {children}
          </div>
        </div>
      </AppProvider>
    </NextIntlClientProvider>
  );
}
