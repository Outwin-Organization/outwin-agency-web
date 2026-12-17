"use client";

import Image from "next/image";
import NextLink from "next/link";
import { Link as LocalizedLink } from "@/i18n/routing";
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
        className="relative w-full overflow-hidden border-t border-[#45B7BA]/15 bg-[#03090d] py-14 text-white sm:py-16"
        dir="rtl"
        lang="ar"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-px max-w-5xl bg-gradient-to-r from-transparent via-[#45B7BA]/80 to-transparent shadow-[0_0_35px_#45B7BA]" />
        <div className="pointer-events-none absolute -top-28 left-1/2 h-56 w-[38rem] -translate-x-1/2 rounded-full bg-[#0b6970]/15 blur-[100px]" />

        <div className="container mx-auto px-6 max-w-7xl relative z-10">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1.1fr_.8fr]">
            <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
              <LocalizedLink
                href="/"
                locale="ar"
                className="inline-flex transition-opacity duration-300 hover:opacity-80"
              >
                <Image
                  src={logoSrc}
                  alt="Outwin Studio Logo"
                  width={176}
                  height={56}
                  className="object-contain"
                  priority
                />
              </LocalizedLink>
              <p className="mt-4 max-w-md text-[13px] leading-7 text-slate-300">
                أول استوديو متكامل لإنتاج المحتوى في دمياط الجديدة — مساحة احترافية، معدات متطورة، وفريق جاهز لتحويل أفكارك إلى محتوى حقيقي.
              </p>
              <div className="mt-5 flex items-center gap-2.5">
                <a
                  href="https://www.instagram.com/outwinstudio/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/20 text-slate-300 transition hover:border-[#45B7BA]/50 hover:bg-[#45B7BA]/10 hover:text-[#45B7BA]"
                  aria-label="إنستغرام"
                >
                  <FaInstagram size={14} />
                </a>
                <a
                  href="https://www.facebook.com/outwinstudio/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/20 text-slate-300 transition hover:border-[#45B7BA]/50 hover:bg-[#45B7BA]/10 hover:text-[#45B7BA]"
                  aria-label="فيسبوك"
                >
                  <FaFacebookF size={13} />
                </a>
                <a
                  href="https://wa.me/201029752463"
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/20 text-slate-300 transition hover:border-[#45B7BA]/50 hover:bg-[#45B7BA]/10 hover:text-[#45B7BA]"
                  aria-label="واتساب"
                >
                  <FaWhatsapp size={14} />
                </a>
              </div>
            </section>

            <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-[#45B7BA]" />
                ساعات العمل
              </h3>
              <div className="mt-5 space-y-3 text-xs">
                <p className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.05] bg-black/20 px-3 py-3">
                  <span className="font-medium text-slate-300">السبت – الخميس:</span>
                  <span className="whitespace-nowrap text-white">9:00 صباحاً – 12:00 مساءً</span>
                </p>
                <p className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.05] bg-black/20 px-3 py-3">
                  <span className="font-medium text-slate-300">الجمعة:</span>
                  <span className="text-white">مغلق</span>
                </p>
                <p className="rounded-xl border border-[#45B7BA]/15 bg-[#45B7BA]/[0.06] px-3 py-2.5 text-[11px] leading-5 text-[#8ed4d6]">
                  (يتطلب الحجز المسبق)
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-[#45B7BA]" />
                تواصل معنا
              </h3>
              <div className="mt-5 space-y-3 text-xs text-slate-300">
                <p className="flex min-h-11 items-center gap-3 rounded-xl border border-white/[0.05] bg-black/20 px-3 py-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#45B7BA]/10 text-base text-[#45B7BA]">
                    <IoLocationOutline />
                  </span>
                  دمياط الجديدة، مصر
                </p>
                <p className="flex min-h-11 items-center gap-3 rounded-xl border border-white/[0.05] bg-black/20 px-3 py-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#45B7BA]/10 text-base text-[#45B7BA]">
                    <MdOutlinePhoneEnabled />
                  </span>
                  <a href="tel:+201029752463" dir="ltr" className="transition-colors hover:text-white">
                    +20 102 975 2463
                  </a>
                </p>
                <p className="flex min-h-11 items-center gap-3 rounded-xl border border-white/[0.05] bg-black/20 px-3 py-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#45B7BA]/10 text-base text-[#45B7BA]">
                    <CiMail />
                  </span>
                  <a href="mailto:studio@outwinads.com" className="break-all transition-colors hover:text-white">
                    studio@outwinads.com
                  </a>
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-[#45B7BA]" />
                روابط سريعة
              </h3>
              <ul className="mt-5 space-y-2 text-xs text-slate-300">
                {studioQuickLinks.map((link, idx) => (
                  <li key={idx}>
                    {link.href === "/studio/booking" ? (
                      <NextLink
                        href={link.href}
                        className="flex items-center justify-between rounded-xl bg-gradient-to-l from-[#45B7BA] to-[#31a8ad] px-3 py-3 font-bold text-[#03242c] transition hover:brightness-110"
                      >
                        {link.label}
                        <span aria-hidden="true">←</span>
                      </NextLink>
                    ) : (
                      <LocalizedLink
                        href={link.href}
                        locale="ar"
                        className="flex items-center justify-between rounded-xl border border-white/[0.05] px-3 py-3 transition hover:border-[#45B7BA]/25 hover:bg-white/[0.04] hover:text-white"
                      >
                        {link.label}
                        <span aria-hidden="true" className="text-[#45B7BA]">←</span>
                      </LocalizedLink>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="mt-8 flex justify-center border-t border-white/[0.08] pt-5">
            <p className="text-center text-xs font-light tracking-wide text-gray-400 transition-opacity hover:opacity-100">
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
            <LocalizedLink
              href="/"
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
            </LocalizedLink>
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
