"use client";

import { CARD } from "@/features/studio/public/components/StudioShared";

type CustomerType = "" | "client" | "photographer";

interface Step0CustomerTypeProps {
    form: { customer_type?: CustomerType };
    setField: (key: "customer_type", value: Exclude<CustomerType, "">) => void;
    errors?: { customer_type?: { message?: string } };
}

const options: Array<{
    id: Exclude<CustomerType, "">;
    title: string;
    description: string;
    icon: string;
}> = [
    {
        id: "client",
        title: "عميل / صانع محتوى",
        description: "تريد حجز الاستوديو مع الخدمات أو المعدات لالتقاط وصناعة محتواك الخاص.",
        icon: "movie",
    },
    {
        id: "photographer",
        title: "مصور محترف / Videographer",
        description: "مصور تريد تأجير المساحة والمعدات لتصوير عملائك أو مشاريعك الخاصة.",
        icon: "photo_camera",
    },
];

export default function Step0CustomerType({ form, setField, errors }: Step0CustomerTypeProps) {
    const selectedType = form.customer_type || "";

    return (
        <div id="customer_type" tabIndex={-1} className="space-y-6 animate-in fade-in duration-300 outline-none">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-white mb-2">مرحباً بك! حدد نوع الحجز</h2>
                <p className="text-sm text-gray-400">اختر الفئة التي تعبر عنك لنقدم لك الخيارات المناسبة لحجزك</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {options.map((option) => {
                    const isSelected = selectedType === option.id;

                    return (
                        <button
                            key={option.id}
                            type="button"
                            onClick={() => setField("customer_type", option.id)}
                            style={CARD}
                            className={`relative flex flex-col items-start p-6 rounded-2xl text-right transition-all duration-300 border ${isSelected
                                ? "border-[#45B7BA] bg-[#45B7BA]/10 shadow-[0_0_20px_rgba(69,183,186,0.15)]"
                                : "border-white/10 hover:border-[#45B7BA]/40 bg-black/20"
                                }`}
                        >
                            <div className="flex items-center justify-between w-full mb-4">
                                <div
                                    className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${isSelected
                                        ? "bg-[#45B7BA] text-black"
                                        : "bg-white/5 text-[#45B7BA] group-hover:bg-[#45B7BA]/20"
                                        }`}
                                >
                                    <span className="material-symbols-outlined text-2xl">{option.icon}</span>
                                </div>

                                <div
                                    className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${isSelected ? "border-[#45B7BA] bg-[#45B7BA]" : "border-white/20"
                                        }`}
                                >
                                    {isSelected && (
                                        <span className="material-symbols-outlined text-xs text-black font-bold">check</span>
                                    )}
                                </div>
                            </div>

                            <h3 className="text-lg font-bold text-white mb-2">{option.title}</h3>
                            <p className="text-xs text-gray-400 leading-relaxed">{option.description}</p>
                        </button>
                    );
                })}
            </div>

            {errors?.customer_type && (
                <p className="text-red-400 text-xs text-center mt-2">{errors.customer_type.message}</p>
            )}
        </div>
    );
}