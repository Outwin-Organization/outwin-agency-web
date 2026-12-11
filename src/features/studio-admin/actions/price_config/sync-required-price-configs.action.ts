"use server";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { fetchProfile } from "@/lib/supabase/services/auth/user/fetch-profile.service";
import { fetchUser } from "@/lib/supabase/services/auth/user/fetch-user.service";
import syncRequiredPriceConfigs from "@/lib/supabase/services/prices/sync-required-price-configs.service";

const PRICE_CONFIG_WRITE_ROLES = new Set(["studio_manager"]);

export async function syncRequiredPriceConfigsAction() {
  const user = await fetchUser();
  if (!user) {
    throw new Error("Unauthorized. Please log in.");
  }

  const profile = await fetchProfile(user.id);
  if (!profile || !PRICE_CONFIG_WRITE_ROLES.has(profile.role)) {
    throw new Error("Forbidden. You do not have permission to update price configurations.");
  }

  const supabase = createSupabaseAdminClient();
  return syncRequiredPriceConfigs(supabase);
}
