"use client";

import { useTranslations } from "next-intl";
import { Link as ILink } from "@/i18n/routing";
import Link from "next/link";

interface DesktopCTAProps {
  pathname?: string;
}

const DesktopCTA = ({ pathname = "" }: DesktopCTAProps) => {
  const t = useTranslations("Navbar");

  return (
    <div className="hidden lg:flex items-center gap-3">
      <Link
        href="/studio"
        className="bg-[#64C0C5] px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-[#04364A] transition-colors hover:bg-[#DAFFFF]"
        role="menuitem"
        aria-label={t("studio")}
        aria-current={pathname.endsWith("/studio") ? "page" : undefined}
      >
        {t("studio")}
      </Link>

      <ILink
        href="/contact"
        className="border border-[#64C0C5] rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#DAFFFF] transition-colors hover:bg-[#64C0C5] hover:text-[#04364A]"
        role="menuitem"
        aria-label={t("contactUs")}
        aria-current={pathname.endsWith("/contact") ? "page" : undefined}
      >
        {t("contactUs")}
      </ILink>
    </div>
  );
};

export default DesktopCTA;
