import type { SupabaseClient } from "@supabase/supabase-js";
import type { SpaceType } from "@/lib/schemas/areas/spacetype.schema";

export default async function getSpaces(
    supabase: SupabaseClient
): Promise<SpaceType[]> {
    const { data, error } = await supabase
        .from("space_types")
        .select("id, space_key, space_name_ar, space_name_en, description, icon, features")
        .order("space_name_ar");

    if (error) throw error;

    return (data ?? []) as SpaceType[];
}
