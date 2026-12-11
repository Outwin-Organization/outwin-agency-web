"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import SectionHeader from "@/shared/components/SectionHeader";
import SectionWrapper from "@/shared/components/SectionWrapper";
import { Notification } from "@/components/ui";
import { sendContactEmail } from "@/features/contact/actions";
import FAQForm from "./_components/FAQForm";
import FAQList from "./_components/FAQList";
import { Container } from "@/shared/components";

export default function FAQ({
  faqs = null,
  title = null,
  highlight = null,
  layout = "split",
  formTitle = null,
  formButtonText = null,
  bgColor = "bg-black",
  borderColor = "border-[#0396c8]/60",
  onSubmitForm = null,
}) {
  const t = useTranslations("FAQ");

  // Fallback to i18n values if props are not explicitly provided
  const resolvedFaqs = faqs || t.raw("items");
  const resolvedTitle = title || t("title");
  const resolvedHighlight = highlight || t("highlight");
  const resolvedFormTitle = formTitle || t("form.title");
  const resolvedFormButtonText = formButtonText || t("form.button");

  const [openIndex, setOpenIndex] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    question: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type });
  };

  const closeNotification = () => {
    setNotification((prev) => ({ ...prev, show: false }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (onSubmitForm) {
      await onSubmitForm(formData);
      setIsSubmitting(false);
      setFormData({ name: "", email: "", question: "" });
    } else {
      try {
        const result = await sendContactEmail({
          name: formData.name,
          email: formData.email,
          message: formData.question,
          service: t("form.defaultService"),
        });

        if (result.error) {
          throw new Error(result.error);
        }

        showNotification(
          result.success || t("form.success"),
          "success"
        );
        setFormData({ name: "", email: "", question: "" });
      } catch (error) {
        console.error("FAQ Submission error:", error);
        showNotification(
          error.message || t("form.error"),
          "error"
        );
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (!resolvedFaqs || resolvedFaqs.length === 0) {
    return (
      <SectionWrapper className={`${bgColor} pt-5`}>
        <div className="text-center py-10">
          <p className="text-white/70">{t("noFaqs")}</p>
        </div>
      </SectionWrapper>
    );
  }

  const commonFormProps = {
    formTitle: resolvedFormTitle,
    formData,
    handleFormChange,
    handleFormSubmit,
    formButtonText: resolvedFormButtonText,
    isSubmitting,
  };

  const commonListProps = {
    faqs: resolvedFaqs,
    openIndex,
    toggleFAQ,
    borderColor,
  };

  return (
    <Container>
      <Notification
        isVisible={notification.show}
        message={notification.message}
        type={notification.type}
        onClose={closeNotification}
      />

      <SectionWrapper id="faq-section" className={`${bgColor} md:py-20 pt-20`}>
        <SectionHeader title={resolvedTitle} highlight={resolvedHighlight} />

        {layout === "list-only" && <FAQList {...commonListProps} />}

        {layout === "form-only" && (
          <div className="max-w-2xl mx-auto">
            <FAQForm {...commonFormProps} />
          </div>
        )}

        {layout === "split" && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_minmax(0,1fr)] gap-8">
            <div>
              <FAQList {...commonListProps} />
            </div>
            <div>
              <FAQForm {...commonFormProps} />
            </div>
          </div>
        )}
      </SectionWrapper>
    </Container>
  );
}