"use client";

import { Link } from "@/i18n/routing";
import { useTranslations, useLocale } from "next-intl";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ServiceData } from "@/features/services/types";

const ServiceCardNew = ({ data }: { data: ServiceData }) => {
  const t = useTranslations("ServicesPage"); // أو اسم الـ Namespace الخاص بك
  const locale = useLocale();
  const isRtl = locale === "ar";

  const serviceSlug = data.slug || data.id;

  return (
    <div
      className="group relative bg-[#032131]/65 backdrop-blur-xl rounded-2xl p-7 md:p-8 flex flex-col h-full border border-[#45B7BA]/15 hover:border-[#45B7BA]/45 transition-all duration-300 overflow-hidden"
      style={{ boxShadow: "0 18px 55px rgba(0,0,0,.6),inset 0 1px 0 rgba(69,183,186,.10)" }}
    >
      {/* Inner corner spotlight */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
        style={{
          background: isRtl
            ? "radial-gradient(500px circle at right top,rgba(69,183,186,.14),transparent 55%)"
            : "radial-gradient(500px circle at left top,rgba(69,183,186,.14),transparent 55%)",
        }}
      />

      {/* Hover top edge glow */}
      <div
        className="absolute top-0 left-[8%] right-[8%] h-px opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-500"
        style={{
          background: "linear-gradient(90deg,transparent,rgba(69,183,186,.65),transparent)",
          boxShadow: "0 0 8px rgba(69,183,186,.4)",
        }}
      />

      {/* Header: Title */}
      <div className="relative z-10 flex items-start gap-4 mb-5">
        <h3 className="text-lg md:text-xl lg:text-2xl font-bold text-white uppercase tracking-wider pt-1 group-hover:text-[#45B7BA] transition-colors duration-300 leading-tight">
          {data.title}
        </h3>
      </div>

      {/* Divider */}
      <div
        className="relative z-10 h-px mb-5 opacity-40 group-hover:opacity-70 transition-opacity duration-300"
        style={{
          background: isRtl
            ? "linear-gradient(270deg,rgba(69,183,186,.4),transparent)"
            : "linear-gradient(90deg,rgba(69,183,186,.4),transparent)",
        }}
      />

      {/* Description */}
      <p className="relative z-10 text-sm md:text-base text-gray-400 mb-6 flex-1 leading-relaxed">
        {data.description || (
          <>
            {data.details?.slice(0, 3).join(", ")}
            {data.details && data.details.length > 3 && (isRtl ? " وغيرها..." : " and more…")}
          </>
        )}
      </p>

      {/* Features list */}
      {data.details && data.details.length > 0 && (
        <ul className="relative z-10 mb-6 space-y-1.5">
          {data.details.slice(0, 4).map((detail, i) => (
            <li key={i} className="flex items-center gap-2 text-xs text-gray-400">
              <span className="w-1.5 h-1.5 rounded-full bg-[#45B7BA]/60 flex-shrink-0" />
              {detail}
            </li>
          ))}
        </ul>
      )}

      {/* CTA button */}
      <div className="relative z-10 mt-auto">
        <Link
          href={`/services/${serviceSlug}`}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#45B7BA]/10 hover:bg-[#45B7BA]/20 text-[#45B7BA] border border-[#45B7BA]/20 hover:border-[#45B7BA]/50 font-semibold text-sm transition-all duration-300 group/btn hover:cursor-pointer"
        >
          <span>{t("exploreService")}</span>
          {isRtl ? (
            <ArrowLeft className="w-4 h-4 transition-transform group-hover/btn:-translate-x-1" />
          ) : (
            <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
          )}
        </Link>
      </div>
    </div>
  );
};

export default ServiceCardNew;
