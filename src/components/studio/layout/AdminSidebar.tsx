'use client';

import { useLogin } from '@/lib/auth/hooks/useLogin';
import Image from 'next/image';
import { Link, usePathname } from '@/i18n/navigation';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'لوحة التحكم', icon: 'dashboard' },
  { href: '/calendar', label: 'الجدول الزمني', icon: 'calendar_month' },
  { href: '/bookings', label: 'الحجوزات', icon: 'queue' },
  { href: '/invoices', label: 'الفواتير', icon: 'receipt_long' },
  { href: '/prices', label: 'الأسعار', icon: 'bar_chart' },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { signOut } = useLogin()

  return (
    <aside className="fixed right-0 top-0 z-50 hidden h-full w-studio_sidebar_width border-l border-studio-outline-variant bg-studio-surface-container-low flex-col md:flex">
      {/* Brand */}
      <div className="flex shrink-0 items-center gap-3 border-b border-studio-outline-variant/50 px-5 py-5">
        <Image src="/Icon.svg" alt="Outwin Studio" width={40} height={40} className="object-contain" priority />
        <div className="min-w-0">
          <h1 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface font-bold leading-tight truncate">
            Outwin Studio
          </h1>
          <p className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant mt-0.5 truncate">
            لوحة التحكم الإدارية
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="studio-no-scrollbar flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href) && item.href !== '#');

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 rounded-sm border px-3.5 py-2.5 transition-all duration-150 group
                ${active
                  ? 'border-studio-primary/20 bg-studio-primary/10 text-studio-primary'
                  : 'border-transparent text-studio-on-surface-variant hover:bg-studio-surface-container-high hover:text-studio-on-surface'
                }`}
            >
              <span
                className={`material-symbols-outlined shrink-0 text-[20px] ${active ? 'icon-fill' : ''}`}
              >
                {item.icon}
              </span>
              <span className="font-studio-body-md text-studio-body-md font-medium truncate">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="flex shrink-0 flex-col border-t border-studio-outline-variant/50 px-3 pb-5 pt-3">
        <button
          onClick={() => signOut()}
          className="flex w-full items-center gap-3 rounded-xl border border-transparent px-3.5 py-2.5 text-studio-on-surface-variant transition-all hover:bg-studio-error/10 hover:text-studio-error group"
        >
          <span className="material-symbols-outlined transition-transform text-[20px] group-hover:-translate-x-0.5">
            logout
          </span>
          <span className="font-studio-body-md text-studio-body-md font-medium">تسجيل الخروج</span>
        </button>
      </div>
    </aside>
  );
}
