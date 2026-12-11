'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { BaseUser } from '@/lib/schemas';
import Image from 'next/image';
import { BookingDetailModal } from '@/components/studio/bookings/BookingDetailModal';
import { usePathname, useRouter } from '@/i18n/navigation';

export function AdminTopbar({ title, profile }: { title?: string; profile: BaseUser }) {
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const showBackButton = pathname !== '/dashboard';

  const handleBack = () => {
    if (pathname === '/invoices') {
      router.push('/dashboard');
      return;
    }
    if (pathname.startsWith('/invoices/')) {
      router.push('/invoices');
      return;
    }

    router.push('/dashboard');
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 flex h-studio_topbar_height items-center justify-between border-b border-studio-outline-variant bg-studio-surface-container-low/95 px-studio_gutter gap-4 backdrop-blur-md md:right-studio_sidebar_width">
        {/* Mobile: logo */}
        <div className="flex items-center gap-2 md:hidden">
          <Image src="/Icon.svg" alt="Outwin Studio" width={22} height={22} className="object-contain" />
          <span className="font-studio-title-lg text-studio-title-lg text-studio-on-surface font-bold">
            Outwin
          </span>
        </div>

        <div className="flex items-center gap-2">
          {showBackButton && (
            <Button
              type="button"
              variant="ghost"
              onClick={handleBack}
              className="h-9 px-4 rounded-xl border border-studio-outline-variant bg-transparent text-studio-on-surface-variant transition-colors hover:bg-studio-surface-container hover:text-studio-on-surface text-sm font-medium"
              aria-label="الرجوع"
            >
              الرجوع
            </Button>
          )}
        </div>

        {/* Desktop: Search bar + dropdown popup */}
        <div className="hidden flex-1 items-center md:flex">
          {title ? (
            <h2 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface font-semibold">
              {title}
            </h2>
          ) : null}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          {/* <Button
            variant="ghost"
            size="icon"
            className="relative flex h-9 w-9 items-center justify-center border border-transparent hover:border-studio-outline-variant bg-transparent hover:bg-studio-surface-container text-studio-on-surface-variant hover:text-studio-on-surface p-0 rounded-xl transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full border-2 border-studio-surface-container-low bg-studio-error" />
          </Button> */}

          {/* Divider */}
          <div className="bg-studio-outline-variant mx-1 hidden h-6 w-px md:block" />

          {/* User */}
          <Button
            variant="ghost"
            className="hover:bg-studio-surface-container hover:border-studio-outline-variant group flex h-auto items-center justify-end gap-2.5 border border-transparent pl-1 pr-2 py-1 text-right rounded-xl transition-colors bg-transparent"
          >
            <div className="hidden flex-col items-end md:flex">
              <span className="font-studio-body-md text-studio-body-md text-studio-on-surface font-medium leading-none">
                {profile.full_name}
              </span>
              <span className="font-studio-label-md text-studio-on-surface-variant text-[11px] mt-0.5 leading-none">
                {profile.role}
              </span>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-studio-primary/20 bg-studio-primary/10 text-studio-primary font-bold text-sm rounded-xl transition-colors group-hover:bg-studio-primary group-hover:text-studio-on-primary">
              {profile.full_name.charAt(0)}
            </div>
          </Button>
        </div>
      </header>

      {/* ── Booking Details Modal ── */}
      {selectedBookingId && (
        <BookingDetailModal
          bookingId={selectedBookingId}
          onClose={() => setSelectedBookingId(null)}
        />
      )}
    </>
  );
}

