import type { SupabaseClient } from "@supabase/supabase-js";
import type { SpaceType } from "@/lib/schemas/areas/spacetype.schema";

export default async function getSpaceById(
    supabase: SupabaseClient,
    spaceId: string,
): Promise<SpaceType> {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(spaceId);
    const query = supabase
        .from("space_types")
        .select("id, space_key, space_name_ar, space_name_en, description, icon, features");
    const { data, error } = await (isUuid ? query.eq("id", spaceId) : query.eq("space_key", spaceId)).single();

    if (error) throw error;

    return data as SpaceType;
}
