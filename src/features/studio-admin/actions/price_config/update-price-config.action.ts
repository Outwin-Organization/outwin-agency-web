"use server";

import { updatePriceConfigSchema } from "@/lib/schemas/price-config.schema";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { fetchProfile } from "@/lib/supabase/services/auth/user/fetch-profile.service";
import { fetchUser } from "@/lib/supabase/services/auth/user/fetch-user.service";
import updatePriceConfig from "@/lib/supabase/services/prices/update-price-config.service";

const PRICE_CONFIG_WRITE_ROLES = new Set(["studio_manager"]);

export async function updatePriceConfigAction(input: unknown) {
    const validatedInput = updatePriceConfigSchema.parse(input);

    const user = await fetchUser();
    if (!user) {
        throw new Error("Unauthorized. Please log in.");
    }

    const profile = await fetchProfile(user.id);
    if (!profile || !PRICE_CONFIG_WRITE_ROLES.has(profile.role)) {
        throw new Error("Forbidden. You do not have permission to update price configurations.");
    }

    const supabase = createSupabaseAdminClient();

    const updatedPriceConfig = await updatePriceConfig(supabase, {
        ...validatedInput,
        updated_by: user.id,
    });

    return updatedPriceConfig;
}
