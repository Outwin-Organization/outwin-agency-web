"use client";

import { CARD, SectionBadge, SectionTitle, TopEdge, FaqItem } from "./StudioShared";
import { FAQS } from "@/features/studio/data";

export default function FaqSection() {
  return (
    <section id="faq" className="mb-16">
      <div className="text-center mb-10">
        <SectionTitle white="الأسئلة" teal="الشائعة" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {FAQS.map((cat) => (
          <div
            key={cat.category}
            className="relative overflow-hidden rounded-2xl p-6 sm:p-8"
            style={CARD}
          >
            <TopEdge />
            <h3
              className="text-sm font-bold text-[#45B7BA] tracking-widest uppercase mb-5 text-right pb-3 border-b"
              style={{ borderColor: "rgba(69,183,186,.15)" }}
            >
              {cat.category}
            </h3>
            {cat.items.map((item, i) => (
              <FaqItem key={i} q={item.q} a={item.a} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
