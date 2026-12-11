import type { SupabaseClient } from "@supabase/supabase-js";

export default async function deletePriceConfig(
    supabase: SupabaseClient,
    id: string
): Promise<void> {
    const { error } = await supabase
        .from("price_config")
        .delete()
        .eq("id", id);

    if (error) throw error;
}