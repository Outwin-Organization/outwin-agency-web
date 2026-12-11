"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/solid";
import DesktopMenu from "./_components/DesktopMenu";
import DesktopCTA from "./_components/DesktopCTA";
import MobileMenu from "./_components/MobileMenu";
import LanguageSwitcher from "./_components/LanguageSwitcher";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const t = useTranslations("Navbar");

  const navItems = [
    { label: t("home"), href: "/" },
    { label: t("about"), href: "/about" },
    { label: t("services"), href: "/services" },
    { label: t("projects"), href: "/projects" },
    { label: t("clients"), href: "/clients" },
    { label: t("portfolio"), href: "/portfolio" },
  ];

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <div className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <nav
        className="
          w-full max-w-7xl
          bg-[#03131a]/95 backdrop-blur-md
          border border-[#64C0C5]/35
          rounded-2xl
          px-4 py-3
          flex justify-between items-center
          shadow-[0_0_20px_rgba(4,54,74,0.3)]
        "
        role="navigation"
        aria-label={t("ariaNavigation")}
      >
        {/* Logo Section */}
        <Link href="/public" aria-label={t("ariaLogo")} className="flex items-center gap-2">
          <span className="relative block h-10 w-30 shrink-0">
            <Image
              src="/1.png"
              alt="Outwin Logo"
              fill
              sizes="120px"
              className="cursor-pointer object-contain"
              priority
            />
          </span>
        </Link>

        {/* Desktop Menu - Centered Navigation Links */}
        <DesktopMenu navItems={navItems} isActive={isActive} />

        {/* CTA Buttons - Language, Studio & Contact Us */}
        <div className="hidden lg:flex items-center gap-3">
          <LanguageSwitcher />
          <DesktopCTA pathname={pathname} />
        </div>

        {/* Hamburger Icon - Mobile Only */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="lg:hidden p-2 text-[#DAFFFF] transition-colors hover:text-[#64C0C5]"
          aria-label={isOpen ? t("ariaCloseMenu") : t("ariaOpenMenu")}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
        >
          {isOpen ? (
            <XMarkIcon className="w-6 h-6" aria-hidden="true" />
          ) : (
            <Bars3Icon className="w-6 h-6" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* Mobile Menu Overlay */}
      <MobileMenu
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        navItems={navItems}
        isActive={isActive}
      />
    </div>
  );
};

export default Navbar;
