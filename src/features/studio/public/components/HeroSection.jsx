"use client";

import { VideoIcon, MicIcon, CameraIcon, LightIcon, LocationIcon } from "@/features/studio/shared/icons";
import { CARD, TopEdge } from "./StudioShared";
import Link from "next/link";

/** Each feature pill in the Hero right column */
const HERO_FEATURES = [
  {
    icon: MicIcon,
    label: "إعداد بودكاست ومقابلات متكامل",
    accent: "#45B7BA",
  },
  {
    icon: CameraIcon,
    label: "تصوير فوتوغرافي وفيديو احترافي",
    accent: "#5AE9FD",
  },
  {
    icon: LightIcon,
    label: "إضاءة وكاميرات متعددة عالية الجودة",
    accent: "#45B7BA",
  },
  {
    icon: LocationIcon,
    label: "دمياط الجديدة، مصر",
    accent: "#2F8FA0",
  },
];

export default function HeroSection({ onScrollToServices }) {
  return (
    <section className="mb-12" style={{ animation: "fadeUp .7s ease both" }}>
      {/* Main card */}
      <div
        className="relative overflow-hidden rounded-3xl p-10 sm:p-14"
        style={{ ...CARD, boxShadow: "0 32px 80px rgba(0,0,0,.65),inset 0 1px 0 rgba(69,183,186,.18)" }}
      >
        {/* Ambient blob */}
        <div
          className="absolute pointer-events-none"
          style={{ top: -80, right: -50, width: 480, height: 480, borderRadius: "50%", background: "radial-gradient(circle,rgba(69,183,186,.13) 0%,transparent 65%)", filter: "blur(55px)" }}
        />
        {/* Top glow */}
        <div
          className="absolute top-0 left-[8%] right-[8%] h-px pointer-events-none"
          style={{ background: "linear-gradient(90deg,transparent,rgba(69,183,186,.55),rgba(69,183,186,.85),rgba(69,183,186,.55),transparent)", boxShadow: "0 0 12px rgba(69,183,186,.5)" }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* ── Left: Text ── */}
          <div>
            {/* Eyebrow badge */}
            <div className="inline-flex items-center gap-2.5 mb-6">
              <div className="p-2 bg-gradient-to-br from-[#45B7BA]/20 to-[#2F8FA0]/10 border border-[#45B7BA]/25 rounded-xl text-[#45B7BA]"
                style={{ boxShadow: "0 0 14px rgba(69,183,186,.2)" }}>
                <VideoIcon className="w-5 h-5" />
              </div>
              <span
                className="px-3 py-1.5 rounded-full bg-[#45B7BA]/10 border border-[#45B7BA]/30 text-[#45B7BA] text-xs font-semibold tracking-widest uppercase"
                style={{ animation: "badgePulse 3s ease-in-out infinite" }}
              >
                استوديو إنتاج محتوى متكامل
              </span>
            </div>

            {/* H1 */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight mb-5 text-right">
              <span className="block text-white">Outwin Studio</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-l from-[#45B7BA] via-[#2F8FA0] to-[#006781]">
                صوّر. سجّل. أنتج.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-gray-300 mb-8 leading-relaxed text-right">
              استوديو إنتاج محتوى متكامل في دمياط الجديدة — مساحة احترافية، معدات متطورة، وفريق جاهز لتحويل أفكارك لمحتوى حقيقي. سواء كنت صانع محتوى، طبيباً، صاحب بيزنس، أو براند — هنا تجد كل ما تحتاجه لتصوير، تسجيل، وإنتاج محتوى يستحق المشاهدة.            </p>

            {/* CTAs */}
            <div className="flex flex-wrap w-full gap-3 justify-start">
              <Link
                href="/studio/booking"
                className="group inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-l from-[#45B7BA] to-[#2F8FA0] text-black font-bold rounded-full hover:shadow-[0_0_40px_rgba(69,183,186,.5)] hover:scale-105 transition-all duration-300"
              >
                احجز جلستك الآن
                <svg className="w-4 h-4 rotate-180 transform group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
              <button
                onClick={onScrollToServices}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full border border-[#45B7BA]/30 text-[#45B7BA] font-semibold hover:bg-[#45B7BA]/10 hover:border-[#45B7BA]/60 transition-all duration-300"
              >
                استكشف خدماتنا
              </button>
            </div>
          </div>

          {/* ── Right: Branded feature pills ── */}
          <div className="hidden lg:flex flex-col gap-3">
            {HERO_FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="group flex items-center gap-4 px-5 py-3.5 rounded-2xl border border-[#45B7BA]/15 bg-white/[0.03] backdrop-blur-sm hover:border-[#45B7BA]/35 hover:bg-[#45B7BA]/5 transition-all duration-300 flex-row-reverse"
                  style={{ boxShadow: "inset 0 1px 0 rgba(69,183,186,.06), 0 4px 16px rgba(0,0,0,.2)" }}
                >
                  {/* Icon container */}
                  <div
                    className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                    style={{
                      background: `linear-gradient(135deg, ${f.accent}25, ${f.accent}10)`,
                      border: `1px solid ${f.accent}35`,
                      boxShadow: `0 0 0 0 ${f.accent}40`,
                      color: f.accent,
                    }}
                  >
                    <Icon className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
                  </div>

                  {/* Label */}
                  <span className="text-sm text-gray-200 font-medium text-right flex-1 leading-snug group-hover:text-white transition-colors duration-200">
                    {f.label}
                  </span>

                  {/* Right accent dot */}
                  <div
                    className="flex-shrink-0 w-1.5 h-1.5 rounded-full opacity-40 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: f.accent }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Mobile: compact icon pills ── */}
      <div className="flex flex-wrap gap-2.5 mt-4 lg:hidden justify-center">
        {HERO_FEATURES.map((f, i) => {
          const Icon = f.icon;
          return (
            <div
              key={i}
              className="flex items-center gap-2 px-3 py-2 rounded-full border border-[#45B7BA]/15 bg-white/5 text-sm text-gray-300"
            >
              <div
                className="w-5 h-5 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: `${f.accent}20`, color: f.accent }}
              >
                <Icon style={{ width: 12, height: 12 }} />
              </div>
              <span>{f.label}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

