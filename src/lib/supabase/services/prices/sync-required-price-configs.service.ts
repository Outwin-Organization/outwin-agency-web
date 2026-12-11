import { missingRequiredPriceConfigs } from "@/lib/booking/required-price-configs";
import type { PriceConfig } from "@/lib/schemas/price-config.schema";
import type { SupabaseClient } from "@supabase/supabase-js";

export default async function syncRequiredPriceConfigs(
  supabase: SupabaseClient
): Promise<PriceConfig[]> {
  const { data: existingConfigs, error: fetchError } = await supabase
    .from("price_config")
    .select("key");

  if (fetchError) throw fetchError;

  const missingConfigs = missingRequiredPriceConfigs(existingConfigs ?? []);
  if (missingConfigs.length === 0) return [];

  const { data, error } = await supabase
    .from("price_config")
    .insert(missingConfigs)
    .select();

  if (error) throw error;

  return (data ?? []) as PriceConfig[];
}
