import React, { useMemo } from "react";
import { usePriceConfigs } from "@/features/studio-admin/hooks/use-price-configs";
import {
    PHOTOGRAPHER_EQUIPMENT_CATALOG,
    photographerEquipmentPriceLabel,
} from "@/lib/booking/photographer-equipment-catalog";

export default function StepPhotographer2({ form, setField }) {
    const selectedEquipments = form.photographer_equipments || [];
    const { priceConfigs } = usePriceConfigs();

    const equipmentList = useMemo(
        () =>
            PHOTOGRAPHER_EQUIPMENT_CATALOG.map((item) => ({
                ...item,
                label: priceConfigs.find((config) => config.key === item.priceKey && config.is_active)?.name_ar ?? item.label,
                priceLabel: photographerEquipmentPriceLabel(priceConfigs, item),
            })),
        [priceConfigs]
    );

    const toggleItem = (id) => {
        if (selectedEquipments.includes(id)) {
            setField(
                "photographer_equipments",
                selectedEquipments.filter((item) => item !== id)
            );
        } else {
            setField("photographer_equipments", [...selectedEquipments, id]);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">المعدات الإضافية (Checklist)</h2>
                <p className="text-sm text-gray-400">حدد المعدات التي تحتاجها بأسعار واضحة</p>
            </div>

            <div className="space-y-2">
                {equipmentList.map((item) => {
                    const isChecked = selectedEquipments.includes(item.id);
                    return (
                        <div
                            key={item.id}
                            onClick={() => toggleItem(item.id)}
                            className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all duration-200 ${isChecked
                                    ? "border-[#45B7BA] bg-[#45B7BA]/10"
                                    : "border-white/10 bg-black/20 hover:border-white/20"
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    checked={isChecked}
                                    readOnly
                                    className="w-4 h-4 accent-[#45B7BA] rounded cursor-pointer"
                                />
                                <span className="text-sm font-bold text-white">{item.label}</span>
                            </div>

                            <div className="text-left">
                                {item.priceLabel ? (
                                    <span className="text-sm font-bold text-[#45B7BA]">{item.priceLabel}</span>
                                ) : (
                                    <span className="text-xs text-gray-400 block">السعر من جدول الأسعار</span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
