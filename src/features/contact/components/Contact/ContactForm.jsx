"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Send from "lucide-react/dist/esm/icons/send.js";
import User from "lucide-react/dist/esm/icons/user.js";
import Mail from "lucide-react/dist/esm/icons/mail.js";
import Phone from "lucide-react/dist/esm/icons/phone.js";
import DollarSign from "lucide-react/dist/esm/icons/dollar-sign.js";
import MessageSquare from "lucide-react/dist/esm/icons/message-square.js";
import { Notification } from "@/components/ui";
import { sendContactEmail } from "@/features/contact/actions";
import { useLocale, useTranslations } from "next-intl";

const ContactForm = () => {
  const t = useTranslations("ContactPage.form");
  const locale = useLocale();
  const [services, setServices] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    budget: "",
    message: "",
    service: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "success",
  });


  useEffect(() => {
    let isMounted = true;

    fetch(`/api/services?locale=${locale}`)
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load services");
        return response.json();
      })
      .then((loadedServices) => {
        if (isMounted) setServices(Array.isArray(loadedServices) ? loadedServices : []);
      })
      .catch(() => {
        if (isMounted) setServices([]);
      });

    return () => {
      isMounted = false;
    };
  }, [locale]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type });
  };

  const closeNotification = () => {
    setNotification((prev) => ({ ...prev, show: false }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const result = await sendContactEmail(formData);
      if (result.error) throw new Error(result.error);
      setFormData({ name: "", email: "", phone: "", budget: "", message: "", service: "" });
      showNotification(t("success"), "success");
    } catch (error) {
      console.error("Submission error:", error);
      showNotification(t("error"), "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  /* shared input class */
  const inputCls =
    "w-full bg-[#02090D]/90 backdrop-blur-sm border border-[#4AA8AD]/35 rounded-xl px-4 py-3.5 text-sm text-[#C5DDDE] placeholder:text-[#C5DDDE]/45 focus:outline-none focus:border-[#78C6C8] focus:ring-2 focus:ring-[#4AA8AD]/25 focus:bg-[#02090D] transition-all duration-300 hover:border-[#4AA8AD]/70";
  const iconCls =
    "absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none";

  return (
    <>
      <Notification
        isVisible={notification.show}
        message={notification.message}
        type={notification.type}
        onClose={closeNotification}
      />

      <motion.form
        onSubmit={handleSubmit}
        className="space-y-5"
        variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } }}
        initial="hidden"
        animate="visible"
      >
        {/* Row 1: Name + Email */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Name */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-widest">
              <User className="w-3.5 h-3.5 text-[#45B7BA]" />
              {t("nameLabel")} <span className="text-[#45B7BA]">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder={t("namePlaceholder")}
                className={`${inputCls} pl-10`}
              />
              <User className={iconCls} />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-widest">
              <Mail className="w-3.5 h-3.5 text-[#45B7BA]" />
              {t("emailLabel")}
            </label>
            <div className="relative">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder={t("emailPlaceholder")}
                className={`${inputCls} pl-10`}
              />
              <Mail className={iconCls} />
            </div>
          </div>
        </div>

        {/* Row 2: Phone + Service */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Phone */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-widest">
              <Phone className="w-3.5 h-3.5 text-[#45B7BA]" />
              {t("phoneLabel")} <span className="text-[#45B7BA]">*</span>
            </label>
            <div className="relative">
              <input
                type="tel"
                name="phone"
                dir="ltr"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder={t("phonePlaceholder")}
                className={`${inputCls} pl-10 text-left`}
              />
              <Phone className={iconCls} />
            </div>
          </div>

          {/* Service */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-widest">
              <MessageSquare className="w-3.5 h-3.5 text-[#45B7BA]" />
              {t("serviceLabel")} <span className="text-[#45B7BA]">*</span>
            </label>
            <div className="relative">
              <select
                name="service"
                value={formData.service}
                onChange={handleChange}
                required
                className={`${inputCls} pl-10 hover:cursor-pointer appearance-none`}
              >
                <option
                  value=""
                  disabled
                  className="bg-[#031a24] text-gray-400"
                >
                  {t("servicePlaceholder")}
                </option>
                {services.map((service) => (
                  <option
                    key={service.id}
                    value={service.slug}
                    className="bg-[#031a24] text-white"
                  >
                    {service.title}
                  </option>
                ))}
              </select>
              <MessageSquare className={iconCls} />
              {/* Chevron */}
              <svg
                className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Optional budget */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-widest">
            <DollarSign className="w-3.5 h-3.5 text-[#45B7BA]" />
            {t("budgetLabel")} <span className="text-[#45B7BA]">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              required
              placeholder={t("budgetPlaceholder")}
              className={`${inputCls} pl-10`}
            />
            <DollarSign className={iconCls} />
          </div>
        </div>

        {/* Row 3: Message */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-widest">
            <MessageSquare className="w-3.5 h-3.5 text-[#45B7BA]" />
            {t("messageLabel")} <span className="text-[#45B7BA]">*</span>
          </label>
          <textarea
            name="message"
            value={formData.message}
            onChange={handleChange}
            required
            rows={5}
            placeholder={t("messagePlaceholder")}
            className={`${inputCls} resize-none`}
          />
        </div>

        {/* Divider */}
        <div
          className="h-px w-full"
          style={{
            background:
              "linear-gradient(90deg,transparent,rgba(69,183,186,.25),transparent)",
          }}
        />

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full px-8 py-4 hover:cursor-pointer bg-[#4AA8AD] text-[#02090D] font-bold rounded-xl hover:bg-[#78C6C8] hover:shadow-[0_0_28px_rgba(74,168,173,.3)] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-3 group hover:scale-[1.01]"
        >
          {isSubmitting ? (
            <>
              <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              <span className="font-bold">{t("sending")}</span>
            </>
          ) : (
            <>
              <span className="font-bold">{t("submit")}</span>
              <Send className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>

        {/* Fine print */}
        <p className="text-center text-xs text-gray-600">
          {t("finePrint", { hours: t("hours") })}
        </p>
      </motion.form>
    </>
  );
};

export default ContactForm;
