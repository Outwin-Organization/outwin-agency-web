// components/shared/SectionHeader.tsx
import React, { type ReactNode } from "react";

export interface SectionHeaderItem {
  label: string;
  description: string;
}

interface SectionHeaderProps {
  title: string;
  highlight?: string;
  subTitle?: ReactNode;
  items?: SectionHeaderItem[];
  className?: string;
}

const SectionHeader = ({
  title,
  highlight,
  subTitle,
  items,
  className = "",
}: SectionHeaderProps) => {
  return (
    <div
      className={`w-full flex flex-col items-center justify-center text-center mb-10 md:mb-16 ${className}`}
    >
      <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold uppercase tracking-wide leading-tight flex flex-wrap items-center justify-center gap-x-3">
        <span className="text-white">{title}</span>
        {highlight && (
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#45B7BA] to-[#5AE9FD]">
            {highlight}
          </span>
        )}
      </h2>

      {subTitle && (
        <p className="mt-4 text-sm sm:text-base md:text-lg text-[#94a3b8] max-w-2xl leading-relaxed">
          {subTitle}
        </p>
      )}

      {/* List Items Layout */}
      {items && items.length > 0 && (
        <ul className="mt-8 space-y-3 text-[#45B7BA] text-sm sm:text-base md:text-lg max-w-2xl w-full text-right dir-rtl">
          {items.map((item, index) => (
            <li key={index} className="flex items-start justify-start gap-2.5 leading-relaxed">
              {/* Diamond Bullet Icon */}
              <span className="text-[#45B7BA] text-xs mt-1.5 select-none">◆</span>

              <div className="space-x-1">
                <strong className="font-bold text-[#45B7BA]">{item.label}: </strong>
                <span className="text-[#94a3b8] font-medium">{item.description}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SectionHeader;