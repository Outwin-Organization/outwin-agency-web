import type { SupabaseClient } from "@supabase/supabase-js";
import type { Setup } from "@/lib/schemas/areas/setup.schema";

export default async function getSetups(supabase: SupabaseClient): Promise<Setup[]> {
    const { data: setupRows, error } = await supabase
        .from("setups")
        .select("id, setup_key, setup_name_ar, setup_name_en, description, thumbnail_url, is_client_visible, display_order, session_keys")
        .order("display_order", { ascending: true })
        .order("setup_name_ar", { ascending: true });

    if (error) throw error;
    return (setupRows ?? []) as Setup[];
}
