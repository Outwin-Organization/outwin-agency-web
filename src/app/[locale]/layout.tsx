import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Toaster } from "sonner";
import "./globals.css";
import { AppProvider } from "@/shared/providers/AppProvider";
import { PasswordRecoveryRedirect } from "@/shared/providers/PasswordRecoveryRedirect";
import { fetchUser } from "@/lib/supabase/services/auth/user/fetch-user.service";
import { fetchProfile } from "@/lib/supabase/services/auth/user/fetch-profile.service";
import { routing } from "@/i18n/routing";

export const metadata: Metadata = {
  title: "Outwin Agency | وكالة تسويق رقمي متكاملة",
  description: "حلول رقمية تصنع نمواً حقيقياً",
  icons: {
    icon: "/Icon.svg",
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages();
  const user = await fetchUser();
  const profile = user ? await fetchProfile(user.id) : null;
  const dir = locale === "ar" ? "rtl" : "ltr";
  const fontClass = locale === "ar" ? "font-arabic" : "font-english";

  return (
    <div lang={locale} dir={dir} className={`${fontClass} min-h-screen w-full`}>
      <NextIntlClientProvider messages={messages}>
        <PasswordRecoveryRedirect />
        <AppProvider profile={profile}>{children}</AppProvider>
        <Toaster richColors position="top-center" />
      </NextIntlClientProvider>
    </div>
  );
}
