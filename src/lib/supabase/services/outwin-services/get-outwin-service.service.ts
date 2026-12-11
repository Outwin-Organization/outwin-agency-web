import type { SupabaseClient } from "@supabase/supabase-js";

export default async function getServices(
    supabase: SupabaseClient
) {
    const { data, error } = await supabase
        .from("services")
        .select("id,service_key,service_name_ar,service_name_en,description");

    if (error) throw error;

    return data;
}
