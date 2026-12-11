"use client";

import { Link as ILink } from "@/i18n/routing";
import Link from "next/link";
import { useTranslations } from "next-intl";
import SectionWrapper from "@/shared/components/SectionWrapper";

interface PrimaryAction {
  label?: string;
  href?: string;
}

interface CallToActionProps {
  title?: string;
  description?: string;
  primaryAction?: PrimaryAction;
  variant?: "default" | "strip" | "card";
  className?: string;
  link?: "default" | "studio";
}

const CallToAction = ({
  title,
  description,
  primaryAction,
  variant = "default",
  link = "default",
  className = "",
}: CallToActionProps) => {
  const t = useTranslations("CTA");

  const LinkComponent = link === "default" ? ILink : Link;

  // Determine size classes based on variant
  let containerClasses = "pb-12 md:pb-16";
  let innerClasses = "p-8 md:p-12 min-h-[160px]";
  let textClasses = "text-xl md:text-3xl lg:text-4xl";
  let buttonClasses = "px-8 py-3.5 text-sm md:text-base";

  if (variant === "strip") {
    containerClasses = "py-8 md:py-12";
    innerClasses = "p-6 md:p-8 min-h-[100px]";
    textClasses = "text-lg md:text-2xl";
    buttonClasses = "px-6 py-2.5 text-xs md:text-sm";
  } else if (variant === "card") {
    containerClasses = "py-16";
    innerClasses = "p-10 md:p-14 min-h-[200px]";
    textClasses = "text-2xl md:text-4xl lg:text-5xl";
    buttonClasses = "px-10 py-4 text-base";
  }

  // Fallback values from next-intl translations
  const displayTitle = title ?? t("title");
  const displayDescription = description ?? t("description");
  const buttonLabel = primaryAction?.label ?? t("buttonLabel");

  const buttonHref = primaryAction?.href ?? "/contact";

  return (
    <SectionWrapper className={`${containerClasses} ${className}`.trim()} id="cta-section">
      <div>
        <div
          className={`relative overflow-hidden rounded-2xl bg-[#03141f] backdrop-blur-md border border-white/10 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 group ${innerClasses}`}
        >
          <div
            className="pointer-events-none absolute inset-0 transition duration-300 opacity-60"
            style={{
              background: `radial-gradient(800px circle at var(--tw-border-spacer, left) center, rgba(69,183,186,0.2), transparent 70%)`,
            }}
          />

          {/* Background Gradient (Subtle Static) */}
          <span className="absolute inset-0 bg-gradient-to-r rtl:bg-gradient-to-l from-[#020d14]/70 to-transparent pointer-events-none opacity-50" />

          {/* Content */}
          <div className="relative z-10 flex-1 w-full flex flex-col sm:items-start items-center">
            <h2 className={`font-bold text-white mb-3 leading-tight ${textClasses}`}>
              {displayTitle}
            </h2>
            {displayDescription && (
              <p className="text-gray-400 text-sm md:text-base max-w-2xl leading-relaxed">
                {displayDescription}
              </p>
            )}
          </div>

          {/* Action Button */}
          <span className="relative z-10 flex-shrink-0 w-full md:w-auto">
            <LinkComponent
              href={buttonHref}
              className={`inline-flex items-center justify-center w-full md:w-auto bg-gradient-to-r from-[#45B7BA] to-[#2F8FA0] text-black font-bold uppercase tracking-wider rounded-lg transition-all duration-300 hover:shadow-[0_0_25px_rgba(69,183,186,0.3)] hover:brightness-110 active:scale-95 ${buttonClasses}`}
            >
              {buttonLabel}
            </LinkComponent>
          </span>
        </div>
      </div>
    </SectionWrapper>
  );
};

export default CallToAction;