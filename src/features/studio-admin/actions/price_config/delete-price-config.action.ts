"use server";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { fetchProfile } from "@/lib/supabase/services/auth/user/fetch-profile.service";
import { fetchUser } from "@/lib/supabase/services/auth/user/fetch-user.service";
import deletePriceConfig from "@/lib/supabase/services/prices/delete-price-config.service";

const PRICE_CONFIG_DELETE_ROLES = new Set(["studio_manager"]);

export async function deletePriceConfigAction(id: string) {
    if (!id) {
        throw new Error("Price config ID is required.");
    }

    const user = await fetchUser();
    if (!user) {
        throw new Error("Unauthorized. Please log in.");
    }

    const profile = await fetchProfile(user.id);
    if (!profile || !PRICE_CONFIG_DELETE_ROLES.has(profile.role)) {
        throw new Error("Forbidden. You do not have permission to delete price configurations.");
    }

    const supabase = createSupabaseAdminClient();

    await deletePriceConfig(supabase, id);

    return { success: true };
}
