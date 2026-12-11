import Link from "next/link";
import { CARD } from "./StudioShared";

export default function FinalCtaSection() {
  return (
    <section id="cta-final">
      <div
        className="relative overflow-hidden rounded-3xl p-10 sm:p-14 text-center group"
        style={{ ...CARD, boxShadow: "0 32px 80px rgba(0,0,0,.65),inset 0 1px 0 rgba(69,183,186,.18)" }}
      >
        {/* Top glow */}
        <div
          className="absolute top-0 w-full h-px pointer-events-none"
          style={{ background: "linear-gradient(90deg,transparent,rgba(69,183,186,.5),transparent)" }}
        />
        {/* Center blob */}
        <div
          className="absolute pointer-events-none opacity-60 group-hover:opacity-100 transition-opacity duration-700"
          style={{ top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 600, height: 400, borderRadius: "50%", background: "radial-gradient(ellipse,rgba(69,183,186,.18) 0%,transparent 65%)", filter: "blur(60px)" }}
        />

        <div className="relative z-10">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
            جاهز تبدأ التصوير؟
          </h2>
          <p className="text-gray-300 text-base sm:text-lg max-w-xl mx-auto mb-8 leading-relaxed">
            احجز جلستك الآن وابدأ في إنتاج محتوى يستحق المشاهدة. فريقنا جاهز لدعمك من التجهيز حتى التسليم النهائي.
          </p>
          <Link
            href="/studio/booking"
            className="group inline-flex items-center gap-3 px-10 py-4 bg-gradient-to-l from-[#45B7BA] to-[#2F8FA0] text-black font-bold rounded-full text-lg hover:shadow-[0_0_50px_rgba(69,183,186,.6)] hover:scale-105 transition-all duration-300"
          >
            احجز جلستك الآن
            <svg
              className="w-5 h-5 rotate-180 transform group-hover:-translate-x-1 transition-transform"
              fill="none" viewBox="0 0 24 24" stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
