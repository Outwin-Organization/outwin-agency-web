import { Link as ILink } from "@/i18n/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import LanguageSwitcher from "./LanguageSwitcher";

const MobileMenu = ({ isOpen, setIsOpen, navItems, isActive }) => {
  const t = useTranslations("Navbar");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        role="button"
        tabIndex={0}
        aria-label={t("closeMenu")}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setIsOpen(false);
        }}
      />

      {/* Menu Content */}
      <div
        id="mobile-menu"
        className="absolute left-4 right-4 top-7 rounded-2xl border border-[#64C0C5]/45 bg-[#04364A] p-6 shadow-2xl animate-in slide-in-from-top-4 duration-200"
      >
        <ul className="flex flex-col gap-2" role="menubar">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.label} role="none">
                <ILink
                  href={item.href}
                  className={`
                    block rounded-xl border-b-2 border-transparent px-5 py-3 text-center text-sm font-medium uppercase tracking-wide transition-colors duration-200
                    ${active
                      ? "border-[#64C0C5] text-[#DAFFFF]"
                      : "text-[#DAFFFF]/70 hover:border-[#64C0C5]/50 hover:text-[#DAFFFF]"
                    }
                  `}
                  onClick={() => setIsOpen(false)}
                  role="menuitem"
                  aria-label={`${t("navigateTo")} ${item.label}`}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </ILink>
              </li>
            );
          })}

          {/* Studio Link */}
          <li role="none" className="mt-2">
            <Link
              href="/studio"
              className={`
                block w-full text-center text-sm font-bold uppercase tracking-wider px-6 py-3 rounded-xl shadow-lg transition-all
                bg-[#64C0C5] text-[#04364A] hover:bg-[#DAFFFF] active:scale-[0.98]
              `}
              onClick={() => setIsOpen(false)}
              role="menuitem"
              aria-label={t("studio")}
            >
              {t("studio")}
            </Link>
          </li>

          {/* Contact Link */}
          <li role="none" className="mt-2">
            <ILink
              href="/contact"
              className={`
                block w-full text-center text-sm font-bold uppercase tracking-wider px-6 py-3 rounded-xl shadow-lg transition-all
                border border-[#64C0C5] text-[#DAFFFF] hover:bg-[#64C0C5] hover:text-[#04364A] active:scale-[0.98]
              `}
              onClick={() => setIsOpen(false)}
              role="menuitem"
              aria-label={t("contactUs")}
            >
              {t("contactUs")}
            </ILink>
          </li>

          <li role="none" className="mt-2">
            <LanguageSwitcher mobile />
          </li>
        </ul>
      </div>
    </div>
  );
};

export default MobileMenu;
