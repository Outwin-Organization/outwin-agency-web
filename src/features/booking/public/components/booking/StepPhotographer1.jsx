import React from "react";
import usePriceConfigs from "@/features/studio-admin/hooks/usePriceConfigs";
import useSpace from "@/features/studio-admin/hooks/use-space";
import { getPhotographerRentalPrice } from "@/lib/booking/session-catalog";
import { getPhotographerPriceKey } from "@/lib/booking/session-price-mapping";

export default function StepPhotographer1({ form, setField, errors }) {
    const selectedType = form.photographer_rental_type || "";
    const { priceConfigs = [], isLoading: isPricesLoading } = usePriceConfigs();
    const { spaces = [] } = useSpace();

    // Get selected space
    const selectedSpace = spaces.find((space) => space.id === form?.space);
    const spaceType = selectedSpace?.space_key || form?.space || "studio";

    // Get real-time prices from price_config
    const spaceOnlyPrice = getPhotographerRentalPrice(spaceType, "space_only", priceConfigs);
    const spaceEquipmentPrice = getPhotographerRentalPrice(spaceType, "space_and_equipment", priceConfigs);

    const options = [
        {
            id: "space_only",
            title: priceConfigs.find((config) => config.key === getPhotographerPriceKey(spaceType, "space_only") && config.is_active)?.name_ar ?? "مساحة فقط (Space Only)",
            price: isPricesLoading ? "جاري التحميل..." : `${spaceOnlyPrice.toLocaleString("ar-EG")} ج/ساعة`,
            subtext: "معايا معداتي الخاصة",
            details: "الاستوديو أو السايكلوراما فقط",
        },
        {
            id: "space_and_equipment",
            title: priceConfigs.find((config) => config.key === getPhotographerPriceKey(spaceType, "space_and_equipment") && config.is_active)?.name_ar ?? "مساحة + معدات الاستوديو",
            price: isPricesLoading ? "جاري التحميل..." : `${spaceEquipmentPrice.toLocaleString("ar-EG")} ج/ساعة`,
            subtext: "عايز كاميرات وإضاءة الاستوديو",
            details: "Checklist + المعدات في الخطوة التالية",
        },
    ];

    return (
        <div id="photographer_rental_type" tabIndex={-1} className="space-y-6 animate-in fade-in duration-300 outline-none">
            {/* Header */}
            <div className="text-right mb-6">
                <h2 className="text-[var(--color-accent)] text-xl font-bold mb-1">
                    نوع الإيجار
                </h2>
                <p className="text-white/90 text-sm font-medium">
                    عنوان الخطوة: &quot;إيه اللي محتاجه؟&quot;
                </p>
            </div>

            {/* Box Containers (Two Independent Columns) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {options.map((opt) => {
                    const isSelected = selectedType === opt.id;
                    return (
                        <div
                            key={opt.id}
                            onClick={() => setField("photographer_rental_type", opt.id)}
                            className={`cursor-pointer rounded-xl border transition-all duration-300 overflow-hidden flex flex-col justify-between ${isSelected
                                ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10 shadow-[0_0_15px_rgba(69,183,186,0.15)]"
                                : "border-white/10 bg-white/[0.02] hover:border-white/20"
                                }`}
                        >
                            {/* Header Button Section */}
                            <div
                                className={`p-4 flex items-center justify-between border-b transition-colors ${isSelected
                                    ? "border-[var(--color-accent)]/30 bg-[var(--color-accent)]/10"
                                    : "border-white/10 bg-white/[0.04]"
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${isSelected
                                            ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-black"
                                            : "border-white/30 bg-transparent"
                                            }`}
                                    >
                                        {isSelected && <span className="font-bold text-xs">✓</span>}
                                    </div>
                                    <span className="text-sm font-bold text-white">
                                        {opt.title}
                                    </span>
                                </div>
                            </div>

                            {/* Box Details Content */}
                            <div className="p-4 space-y-3 text-center text-xs">
                                <div className="text-white/90 font-semibold py-2 border-b border-white/5">
                                    {opt.price}
                                </div>
                                <div className="text-white/70 py-2 border-b border-white/5">
                                    {opt.subtext}
                                </div>
                                <div className="text-white/50 py-2">
                                    {opt.details}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {errors?.photographer_rental_type && (
                <p className="text-red-400 text-xs text-right mt-2">
                    {errors.photographer_rental_type.message}
                </p>
            )}
        </div>
    );
}
