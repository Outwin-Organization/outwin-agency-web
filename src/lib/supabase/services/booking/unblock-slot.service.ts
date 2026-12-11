import type { SupabaseClient } from "@supabase/supabase-js";

/** Soft-unblocks a blocked_slots row by stamping unblocked_at, preserving the audit trail. */
export default async function unblockSlot(id: string, supabase: SupabaseClient): Promise<void> {
  const { data, error } = await supabase
    .from("blocked_slots")
    .update({ unblocked_at: new Date().toISOString() })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("لم يتم العثور على الموعد أو ليست لديك صلاحية تعديله.");
}
