import type { PriceConfig, UpdatePriceConfigInput } from "@/lib/schemas/price-config.schema";
import type { SupabaseClient } from "@supabase/supabase-js";

export default async function updatePriceConfig(
    supabase: SupabaseClient,
    payload: UpdatePriceConfigInput
): Promise<PriceConfig> {
    const { id, price, name_ar, name_en, updated_by } = payload;
    const updatePayload = {
        ...(price !== undefined ? { price } : {}),
        ...(name_ar !== undefined ? { name_ar } : {}),
        ...(name_en !== undefined ? { name_en } : {}),
        ...(updated_by ? { updated_by } : {}),
    };

    const { data, error } = await supabase
        .from("price_config")
        .update(updatePayload)
        .eq("id", id)
        .select()
        .single();

    if (error) throw error;

    return data as PriceConfig;
}
