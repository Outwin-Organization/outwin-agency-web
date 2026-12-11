"use client";

import { Link } from "@/i18n/navigation";

interface NavItem {
  label: string;
  href: string;
}

interface DesktopMenuProps {
  navItems?: NavItem[];
  isActive?: (href: string) => boolean;
}

const DesktopMenu = ({
  navItems = [],
  isActive = () => false,
}: DesktopMenuProps) => {
  return (
    <ul className="hidden lg:flex gap-1 items-center justify-center flex-1 mx-8" role="menubar">
      {navItems.map((item) => {
        const active = isActive(item.href);
        return (
          <li key={item.href} role="none">
            <Link
              href={item.href}
              className={`
                block border-b-2 rounded-2xl border-transparent px-4 py-2 text-[13px] font-medium uppercase tracking-wide transition-colors duration-200
                ${active
                  ? "bg-[#489fa4] text-[#DAFFFF]"
                  : "text-[#DAFFFF]/70 hover:text-[#DAFFFF]"
                }
              `}
              role="menuitem"
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default DesktopMenu;
