"use client";

import Link from "next/link";
import { Link as ILink } from "@/i18n/routing";
import Image from "next/image";

export default function StudioNavbar() {
  return (
    <div className="fixed top-4 left-0 right-0 flex justify-center z-50 px-4">
      <nav
        className="
          w-full max-w-7xl
          bg-[#03131a]/95 backdrop-blur-md
          border border-[#45B7BA]/20
          rounded-2xl
          px-4 py-3
          flex justify-between items-center
          shadow-[0_0_20px_rgba(4,54,74,0.3)]
        "
        role="navigation"
        aria-label="Studio navigation"
        dir="rtl"
      >
        {/* Logo Section */}
        <ILink href="/" locale="ar" aria-label="Outwin home" className="flex items-center gap-2">
          <Image
            src="/assets/main-studio-logo.png"
            alt="Outwin Logo"
            width={120}
            height={40}
            className="cursor-pointer object-contain"
            priority
          />
          <span className="hidden text-[11px] font-bold text-[#45B7BA] bg-[#45B7BA]/10 border border-[#45B7BA]/20 px-2 py-0.5 rounded-full">
            STUDIO
          </span>
        </ILink>

        {/* Links */}
        <div className="hidden md:flex items-center gap-2">
          <Link
            href="#services"
            className="block text-[13px] font-medium tracking-wide py-2 px-5 rounded-full text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-300"
          >
            الخدمات
          </Link>
          <Link
            href="#spaces"
            className="block text-[13px] font-medium tracking-wide py-2 px-5 rounded-full text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-300"
          >
            المساحات
          </Link>
          <Link
            href="#setups"
            className="block text-[13px] font-medium tracking-wide py-2 px-5 rounded-full text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-300"
          >
            الديكورات
          </Link>
          <Link
            href="#faq"
            className="block text-[13px] font-medium tracking-wide py-2 px-5 rounded-full text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-300"
          >
            الأسئلة الشائعة
          </Link>
        </div>

        {/* Links & CTA */}
        <div className="flex items-center gap-3">
          <ILink
            href="/"
            locale="ar"
            className="
              block text-[13px] font-semibold tracking-wide py-2 px-5 rounded-full
              text-[#45B7BA] border border-[#45B7BA]/30 hover:bg-[#45B7BA]/10 hover:border-[#45B7BA]/60
              transition-all duration-300
            "
          >
            الشركة
          </ILink>
          <Link
            href="/studio/booking"
            className="
              relative overflow-hidden group
              bg-gradient-to-r from-[#45B7BA] to-[#26c6da]
              text-[#052636]
              text-xs font-bold tracking-wider uppercase
              px-5 py-2.5 rounded-xl
              shadow-[0_0_15px_rgba(69,183,186,0.4)]
              transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_20px_rgba(69,183,186,0.6)]
            "
          >
            <span className="relative z-10">احجز الآن</span>
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          </Link>
        </div>
      </nav>
    </div>
  );
}
