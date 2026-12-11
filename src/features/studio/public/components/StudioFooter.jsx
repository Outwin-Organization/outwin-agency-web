import { Link } from "@/i18n/routing";
import Image from "next/image";
import { InstagramIcon, FacebookIcon, WhatsAppIcon } from "@/features/studio/shared/icons";

const socialLinkClassName =
  "rounded-full border border-white/10 bg-white/5 p-3 text-gray-400 transition-all duration-300 hover:scale-110 hover:border-[#45B7BA]/60 hover:text-[#45B7BA] hover:shadow-[0_0_20px_rgba(69,183,186,0.45)]";

export default function StudioFooter() {
  return (
    <footer
      className="relative w-full overflow-hidden border-t border-white/5 bg-[#010202] pt-16 text-white"
      dir="rtl"
    >
      <div className="absolute top-0 left-1/2 h-[2px] w-3/4 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#45B7BA] to-transparent shadow-[0_0_60px_#45B7BA]" />
      <div className="pointer-events-none absolute top-0 left-1/2 -mt-24 h-48 w-1/2 -translate-x-1/2 rounded-full bg-[#45B7BA]/20 blur-[90px]" />

      <div className="container relative z-10 mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-8 mb-8 pb-8 border-b border-white/10 md:grid-cols-3">
          <div className="text-right">
            <Link
              href="/studio"
              className="group mb-5 inline-block transition-transform duration-300 hover:scale-105"
            >
              <Image
                src="/assets/studio-Logo-01.png"
                alt="Outwin Studio"
                width={150}
                height={50}
                className="object-contain opacity-90 transition-opacity group-hover:opacity-100"
              />
            </Link>
            <p className="max-w-sm text-sm leading-7 text-gray-400">
              أول استوديو إنتاج محتوى متكامل في دمياط الجديدة. نوفر لك المساحة
              والمعدات والخبرة التقنية لتحويل أفكارك إلى واقع احترافي.
            </p>
          </div>

          <div className="text-right">
            <h2 className="mb-5 text-lg font-bold text-[#45B7BA]">مواعيد العمل</h2>
            <div className="space-y-2 text-sm leading-7 text-gray-300">
              <p>يومياً: من 10:00 صباحاً حتى 10:00 مساءً</p>
              <p>الجمعة: من 2:00 ظهراً حتى 10:00 مساءً</p>
              <p className="pt-1 text-xs text-gray-500">
                (الحجز المسبق مطلوب لجميع الجلسات)
              </p>
            </div>
          </div>

          <div className="text-right">
            <h2 className="mb-5 text-lg font-bold text-[#45B7BA]">تواصل معنا</h2>
            <div className="mb-5 flex items-center gap-3">
              <a
                href="https://www.instagram.com/outwinstudio/"
                target="_blank"
                rel="noopener noreferrer"
                className={socialLinkClassName}
                aria-label="إنستغرام"
              >
                <InstagramIcon className="h-5 w-5" />
              </a>
              <a
                href="https://www.facebook.com/outwinstudio/"
                target="_blank"
                rel="noopener noreferrer"
                className={socialLinkClassName}
                aria-label="فيسبوك"
              >
                <FacebookIcon className="h-5 w-5" />
              </a>
              <a
                href="https://wa.me/201029752463"
                target="_blank"
                rel="noopener noreferrer"
                className={socialLinkClassName}
                aria-label="واتساب"
              >
                <WhatsAppIcon className="h-5 w-5" />
              </a>
            </div>
            <p className="max-w-sm text-sm leading-7 text-gray-400">
              دمياط الجديدة — للتواصل المباشر والحجز عبر الواتساب.
            </p>
          </div>
        </div>

        <div className="flex w-full items-center justify-center bg-black/40 px-4 py-5">
          <p className="text-center text-xs font-light tracking-wide text-gray-500">
            © 2026 Outwin Studio. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  );
}
