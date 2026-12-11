"use client";

import { useLocale, useTranslations } from "next-intl";
import { MoveLeft, MoveRight } from "lucide-react";

const FAQForm = ({
  formTitle,
  formData,
  handleFormChange,
  handleFormSubmit,
  formButtonText,
  isSubmitting,
}) => {
  const t = useTranslations("FAQ.form");
  const locale = useLocale()
  const isAr = locale === "ar"

  return (
    <div className="bg-[#03141f] rounded-2xl border border-white/5 p-8 md:p-10 text-white flex flex-col justify-between h-full shadow-2xl shadow-black/50 relative overflow-hidden group">
      {/* Subtle gradient background on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#45B7BA]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="relative z-10 w-full">
        <h3 className="text-2xl md:text-3xl font-bold mb-8 uppercase tracking-wide text-start dir-auto">
          {formTitle || t("title")}
        </h3>

        <form onSubmit={handleFormSubmit} className="space-y-6">
          <div className="space-y-1">
            <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-[#45B7BA] ms-1 text-start">
              {t("nameLabel")}
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleFormChange}
              placeholder={t("namePlaceholder")}
              className="w-full rounded-lg bg-black/40 border border-white/10 px-5 py-4 text-sm text-white placeholder:text-gray-500 outline-none focus:border-[#45B7BA] focus:bg-black/60 focus:ring-1 focus:ring-[#45B7BA]/50 transition-all duration-300  text-start dir-auto"
              required
              autoComplete="name"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-[#45B7BA] ms-1 text-start">
              {t("emailLabel")}
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleFormChange}
              placeholder={t("emailPlaceholder")}
              className="w-full rounded-lg bg-black/40 border border-white/10 px-5 py-4 text-sm text-white placeholder:text-gray-500 outline-none focus:border-[#45B7BA] focus:bg-black/60 focus:ring-1 focus:ring-[#45B7BA]/50 transition-all duration-300  text-start dir-auto"
              required
              autoComplete="email"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="question" className="block text-xs font-bold uppercase tracking-wider text-[#45B7BA] ms-1 text-start">
              {t("questionLabel")}
            </label>
            <textarea
              id="question"
              name="question"
              value={formData.question}
              onChange={handleFormChange}
              rows={5}
              placeholder={t("questionPlaceholder")}
              className="w-full rounded-lg bg-black/40 border border-white/10 px-5 py-4 text-sm text-white placeholder:text-gray-500 outline-none resize-none focus:border-[#45B7BA] focus:bg-black/60 focus:ring-1 focus:ring-[#45B7BA]/50 transition-all duration-300  text-start dir-auto"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 w-full rounded-lg bg-gradient-to-r from-[#45B7BA] to-[#2F8FA0] text-black font-extrabold text-base tracking-wider py-4 uppercase hover:brightness-110 hover:shadow-[0_0_20px_rgba(69,183,186,0.3)] transition-all duration-300 cursor-pointer flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-[0.98]"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {t("sending")}
              </>
            ) : (
              <>
                {formButtonText || t("button")}
                {isAr ? (
                  <MoveLeft className="h-6 w-6 preview-icon" aria-hidden="true" />
                ) : (
                  <MoveRight className="h-6 w-6 preview-icon" aria-hidden="true" />
                )}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default FAQForm;