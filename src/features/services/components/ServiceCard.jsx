'use client'
import { Link } from "@/i18n/routing";
import { ImageIcon } from "lucide-react";
import { useTranslations } from "next-intl";

const ServiceCard = ({ data }) => {
  const slug = data.slug;
  const t = useTranslations("ServicesPage");
  return (
    <Link href={`/services/${slug}`} className="block h-full group">
      <div className="relative h-full bg-[#03141f] border border-white/5 rounded-2xl p-8 overflow-hidden transition-all duration-500 hover:border-[#45B7BA]/50 hover:shadow-[0_0_40px_rgba(69,183,186,0.1)] flex flex-col items-center text-center">

        {/* Background Gradient Effect */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#45B7BA]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Service visual */}
        <div className="relative w-full aspect-[16/9] mb-8 overflow-hidden rounded-xl border border-[#45B7BA]/20 bg-[#0b253b]">
          {data.image ? (
            <div
              role="img"
              aria-label={data.title}
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{ backgroundImage: `url("${data.image}")` }}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#45B7BA]/70">
              <ImageIcon className="h-10 w-10" aria-hidden="true" />
              <span className="text-xs uppercase tracking-[0.2em]">Image coming soon</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col flex-grow w-full">
          <h3 className="text-xl font-bold text-white mb-4 tracking-wide group-hover:text-[#45B7BA] transition-colors duration-300">
            {data.title}
          </h3>

          <p className="text-gray-400 text-sm leading-relaxed mb-6 line-clamp-3">
            {data.description}
          </p>

          {/* Hidden details for SEO/Accessibility or just structural spacing */}
          <div className="mt-auto border-t border-white/5 pt-4 w-full flex items-center justify-between text-[#45B7BA] text-sm font-semibold tracking-wider">
            <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform -translate-x-2 group-hover:translate-x-0">{t("exploreService")}</span>
            <div className="w-8 h-8 rounded-full bg-[#45B7BA]/10 flex items-center justify-center group-hover:bg-[#45B7BA] group-hover:text-black transition-all duration-300">
              <svg className="w-4 h-4 transform group-hover:-rotate-45 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ServiceCard;
