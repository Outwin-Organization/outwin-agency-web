"use client";

import { useTranslations } from "next-intl";
import SectionWrapper from "@/shared/components/SectionWrapper";
import { AnimatedValue } from "@/components/ui";

export const statsData = [
  { key: "clients", numericValue: 70, suffix: "+" },
  { key: "happyClients", numericValue: 90, suffix: "%" },
  { key: "projects", numericValue: 100, suffix: "+" },
  { key: "creativeAssets", numericValue: 2000, suffix: "+" },
  { key: "yearsExp", numericValue: 6, suffix: "+" },
];

const Stats = () => {
  const t = useTranslations("Stats");

  return (
    <SectionWrapper className="bg-[#020b10] py-20 relative z-20 border-t border-[#45B7BA]/10 2xl:px-0 px-4">
      <div className="
        w-full
        bg-[#051820]/60 backdrop-blur-xl
        border border-[#45B7BA]/30 rounded-3xl
        p-8 md:p-10
        shadow-2xl shadow-[#45B7BA]/5
        transform transition-transform hover:scale-[1.002] duration-500
      ">
        <div className="flex flex-wrap justify-center md:justify-between items-center gap-y-10 gap-x-4">
          {statsData.map((stat, i) => (
            <div key={stat.key} className="flex items-center">

              {/* Stat Content */}
              <div className="flex flex-col items-center group relative min-w-[120px]">
                <div
                  dir="ltr"
                  className="text-4xl md:text-5xl font-bold text-white mb-2 group-hover:text-[#45B7BA] transition-colors duration-300 inline-block text-center"
                >
                  <AnimatedValue value={stat.numericValue} duration={3000} />
                  <span>{stat.suffix}</span>
                </div>

                <div className="h-[2px] w-8 bg-[#45B7BA]/30 mb-2 group-hover:w-full transition-all duration-300" />

                <p className="text-xs md:text-sm font-semibold text-gray-400 uppercase tracking-widest text-center">
                  {t(stat.key)}
                </p>
              </div>

              {/* Dot Separator - Placed naturally in flow */}
              {i < statsData.length - 1 && (
                <div className="hidden md:block w-1.5 h-1.5 rounded-full bg-[#45B7BA]/30 mx-4 lg:mx-8 shrink-0" />
              )}

            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
};

export default Stats;