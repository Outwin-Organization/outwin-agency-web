"use client";

import React from "react";
import { useTranslations } from "next-intl";
import SectionWrapper from "@/shared/components/SectionWrapper";
import SectionHeader from "@/shared/components/SectionHeader";

const iconsMap: Record<string, React.ReactNode> = {
  "modern-tech": (
    <svg className="w-8 h-8 md:w-10 md:h-10 text-[#45B7BA]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
  results: (
    <svg className="w-8 h-8 md:w-10 md:h-10 text-[#45B7BA]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  ),
  "client-first": (
    <svg className="w-8 h-8 md:w-10 md:h-10 text-[#45B7BA]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  specialists: (
    <svg className="w-8 h-8 md:w-10 md:h-10 text-[#45B7BA]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
    </svg>
  ),
  "creative-excellence": (
    <svg className="w-8 h-8 md:w-10 md:h-10 text-[#45B7BA]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
    </svg>
  ),
  "data-driven": (
    <svg className="w-8 h-8 md:w-10 md:h-10 text-[#45B7BA]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
};

interface ReasonItem {
  id: string;
  title: string;
  description: string;
}

const Reasons = () => {
  const t = useTranslations("Reasons");
  const items = t.raw("items") as ReasonItem[];

  return (
    <section className="w-full pt-10 px-4 md:px-6 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-[#45B7BA]/5 blur-[80px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-64 h-64 bg-[#006781]/10 blur-[60px] rounded-full pointer-events-none" />

      <SectionWrapper id="reasons-section">
        <SectionHeader title={t("title")} highlight={t("highlight")} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mt-12">
          {items.map((reason) => (
            <div
              key={reason.id}
              className="group relative bg-[#03141f] overflow-hidden border border-white/5 rounded-2xl p-6 md:p-8 flex flex-col transition-all duration-300 hover:bg-[#041c2b] hover:border-[#45B7BA]/30 hover:shadow-lg hover:shadow-[#003349]/20 hover:-translate-y-1"
            >
              {/* Highlight bar on hover */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#45B7BA] to-[#2F8FA0] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left rounded-t-2xl" />

              <div className="mb-6 p-3 bg-[#053447]/50 rounded-xl w-fit border border-white/5 group-hover:border-[#45B7BA]/30 transition-colors duration-300">
                {iconsMap[reason.id]}
              </div>

              <h3 className="text-xl md:text-2xl font-bold text-white mb-4 leading-tight group-hover:text-[#45B7BA] transition-colors duration-300 ">
                {reason.title}
              </h3>

              <p className="text-sm md:text-base text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors">
                {reason.description}
              </p>
            </div>
          ))}
        </div>
      </SectionWrapper>
    </section>
  );
};

export default Reasons;