"use client";

import Image from "next/image";
import { Link } from "@/i18n/routing";
import FooterLinkColumns from "./FooterLinkColumns";
import SocialMediaIcons from "./SocialMediaIcons";
import { FaInstagram, FaFacebookF, FaWhatsapp } from "react-icons/fa";
import { IoLocationOutline } from "react-icons/io5";
import { CiMail } from "react-icons/ci";
import { MdOutlinePhoneEnabled } from "react-icons/md";
import { useLocale, useTranslations } from "next-intl";

export type FooterVariant = "default" | "studio" | "app";

interface FooterProps {
  logoSrc?: string;
  variant?: FooterVariant;
}

const Footer = ({
  logoSrc = "/1.png",
  variant = "default",
}: FooterProps) => {
  const locale = useLocale();
  const t = useTranslations("Footer");
  const currentYear = new Date().getFullYear();
  const isAr = locale === "ar";

  if (variant === "studio") {
    const studioQuickLinks = [
      { label: "احجز جلسة", href: "/studio/booking" },
      { label: "خدماتنا", href: "/services" },
      { label: "الرئيسية", href: "/" },
      { label: "تواصل معنا", href: "/contact" },
    ];

    return (
      <footer
        className="relative w-full bg-[#010202] text-white pt-24 pb-8 overflow-hidden border-t border-white/5"
        dir="rtl"
        lang="ar"
      >
        {/* Spotlight Effect - Centered Top Gradient */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[2px] bg-gradient-to-r from-transparent via-[#45B7BA] to-transparent opacity-100 shadow-[0_0_60px_#45B7BA]"></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[50%] h-48 bg-[#03131a]/95 blur-[90px] rounded-full pointer-events-none -mt-24"></div>

        <div className="container mx-auto px-6 max-w-7xl relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-16">

            {/* Brand / Logo Section */}
            <div className="flex flex-col items-start gap-4">
              <Link
                href="/studio"
                locale="ar"
                className="block relative group transition-transform hover:scale-105 duration-300"
              >
                <Image
                  src={logoSrc}
                  alt="Outwin Studio Logo"
                  width={160}
                  height={50}
                  className="object-contain opacity-90 transition-opacity group-hover:opacity-100 invert-0"
                  priority
                />
              </Link>
              <p className="text-xs text-white leading-relaxed text-start">
                أول استوديو متكامل لإنتاج المحتوى في دمياط الجديدة — مساحة احترافية، معدات متطورة، وفريق جاهز لتحويل أفكارك إلى محتوى حقيقي.
              </p>
              {/* Social Media Icons */}
              <div className="flex items-center gap-3 mt-2 flex-row-reverse">
                <a
                  href="https://www.instagram.com/outwinstudio/"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-white hover:text-[#45B7BA] hover:border-[#45B7BA]/40 hover:bg-white/10 transition-all"
                  aria-label="إنستغرام"
                >
                  <FaInstagram size={14} />
                </a>
                <a
                  href="https://www.facebook.com/outwinstudio/"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-white hover:text-[#45B7BA] hover:border-[#45B7BA]/40 hover:bg-white/10 transition-all"
                  aria-label="فيسبوك"
                >
                  <FaFacebookF size={13} />
                </a>
                <a
                  href="https://wa.me/201029752463"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-gray-300 hover:text-[#45B7BA] hover:border-[#45B7BA]/40 hover:bg-white/10 transition-all"
                  aria-label="واتساب"
                >
                  <FaWhatsapp size={14} />
                </a>
              </div>
            </div>

            {/* Working Hours */}
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-semibold tracking-widest text-[#45B7BA] uppercase text-start">
                ساعات العمل
              </h3>
              <div className="space-y-1.5 text-xs text-gray-300 text-start">
                <p><span className="text-white font-medium">السبت – الخميس:</span> 9:00 صباحاً – 12:00 مساءً</p>
                <p><span className="text-white font-medium">الجمعة:</span> مغلق</p>
                <p className="text-[#45B7BA]/80 text-[11px] mt-1 font-light">
                  (يتطلب الحجز المسبق)
                </p>
              </div>
            </div>

            {/* Contact Info & Socials */}
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-semibold tracking-widest text-[#45B7BA] uppercase text-start">
                تواصل معنا
              </h3>
              <div className="space-y-1.5 text-xs text-gray-300 text-start">
                <p className="flex items-center gap-2">
                  <span className="text-[#45B7BA]">
                    <IoLocationOutline />
                  </span>
                  دمياط الجديدة، مصر
                </p>
                <p className="flex items-center gap-2">
                  <span className="text-[#45B7BA]">
                    <MdOutlinePhoneEnabled />
                  </span>
                  <a href="tel:+201029752463" dir="ltr" className="hover:text-white transition-colors">
                    +20 102 975 2463
                  </a>
                </p>
                <p className="flex items-center gap-2">
                  <span className="text-[#45B7BA]">
                    <CiMail />
                  </span>
                  <a href="mailto:studio@outwinads.com" className="hover:text-white transition-colors">
                    studio@outwinads.com
                  </a>
                </p>
              </div>
            </div>

            {/* Quick Links */}
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-semibold tracking-widest text-[#45B7BA] uppercase text-start">
                روابط سريعة
              </h3>
              <ul className="space-y-2 text-xs text-gray-300 text-start">
                {studioQuickLinks.map((link, idx) => (
                  <li key={idx}>
                    <Link href={link.href} locale="ar" className="hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Divider */}
          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent my-8 opacity-50"></div>

          {/* Bottom Bar: Copyright */}
          <div className="flex flex-col md:flex-row justify-end items-center gap-4 text-xs text-gray-400 font-light tracking-wide w-full md:flex-row-reverse">
            <p className="order-2 md:order-1 text-start opacity-60 hover:opacity-100 transition-opacity">
              © {currentYear} استوديو أوتوين. جميع الحقوق محفوظة.
            </p>
          </div>
        </div>

        {/* Subtle Background Elements */}
        <div className="absolute bottom-0 left-0 w-full h-full pointer-events-none overflow-hidden opacity-40 mix-blend-screen">
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-[#185E73] rounded-full blur-[120px]"></div>
          <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-[#185E73] rounded-full blur-[120px]"></div>
        </div>
      </footer>
    );
  }

  // Default variant uses the shared translated footer data.
  return (
    <footer
      className="relative w-full bg-[#010202] text-white pt-24 pb-8 overflow-hidden border-t border-white/5"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[2px] bg-gradient-to-r from-transparent via-[#45B7BA] to-transparent opacity-100 shadow-[0_0_60px_#45B7BA]"></div>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[50%] h-48 bg-[#185E73]/20 blur-[90px] rounded-full pointer-events-none -mt-24"></div>

      <div className="container mx-auto px-6 max-w-7xl relative z-10">
        <div className="flex flex-col lg:flex-row justify-between gap-12 lg:gap-8 mb-16">
          <div className="flex flex-col items-start gap-6 lg:w-1/4">
            <Link
              href="/public"
              className="block relative group transition-transform hover:scale-105 duration-300"
            >
              <Image
                src={logoSrc}
                alt="Outwin Logo"
                width={160}
                height={50}
                className="object-contain opacity-90 transition-opacity group-hover:opacity-100 invert-0"
                priority
              />
            </Link>
          </div>

          <div className={`flex-1 ${isAr ? "lg:pr-10" : "lg:pl-10"}`}>
            <FooterLinkColumns lang={locale === "en" ? "en" : "ar"} />
          </div>

          <div className="lg:w-1/4 flex flex-col items-center gap-6">
            <h3 className="text-sm font-semibold tracking-widest text-[#45B7BA] uppercase text-center">
              {t("followUs")}
            </h3>
            <SocialMediaIcons lang={locale === "en" ? "en" : "ar"} />
          </div>
        </div>

        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent my-8 opacity-50"></div>

        <div className="flex flex-col md:flex-row justify-center items-center gap-4 text-xs text-gray-400 font-light tracking-wide w-full">
          <p className="order-2 md:order-1 opacity-60 hover:opacity-100 transition-opacity">
            {t("copyright", { year: currentYear })}
          </p>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full h-full pointer-events-none overflow-hidden opacity-40 mix-blend-screen">
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-[#185E73] rounded-full blur-[120px]"></div>
        <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-[#185E73]  rounded-full blur-[120px]"></div>
      </div>
    </footer>
  );
};

export default Footer;
