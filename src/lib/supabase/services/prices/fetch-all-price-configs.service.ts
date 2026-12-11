import { DEPRECATED_ADDON_PRICE_KEYS } from "@/lib/booking/required-price-configs";
import type { PriceConfig } from "@/lib/schemas/price-config.schema";
import type { SupabaseClient } from "@supabase/supabase-js";

export default async function fetchAllPriceConfigs(
    supabase: SupabaseClient
): Promise<PriceConfig[]> {
    const { data, error } = await supabase
        .from("price_config")
        .select("*")
        .eq("is_active", true);

    if (error) {
        console.error("Error fetching price configs:", error);
        throw error;
    }

    return ((data ?? []) as PriceConfig[]).filter(
        (config) => !DEPRECATED_ADDON_PRICE_KEYS.has(config.key)
    );
}
