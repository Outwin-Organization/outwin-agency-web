"use client";

import { useTranslations } from "next-intl";
import FAQItem from "./FAQItem";

const FAQList = ({ faqs, openIndex, toggleFAQ, borderColor }) => {
  const t = useTranslations("FAQ");
  const listItems = faqs && faqs.length > 0 ? faqs : t.raw("items");

  return (
    <div className="space-y-4">
      {listItems.map((faq, index) => (
        <FAQItem
          key={index}
          faq={faq}
          isOpen={openIndex === index}
          toggleFAQ={toggleFAQ}
          index={index}
          borderColor={borderColor}
        />
      ))}
    </div>
  );
};

export default FAQList;