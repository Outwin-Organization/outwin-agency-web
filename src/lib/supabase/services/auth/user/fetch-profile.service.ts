import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { BaseUser } from "@/lib/schemas";

export async function fetchProfile(userId: string): Promise<BaseUser | null> {
    const supabase = await createSupabaseServerClient();

    const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

    if (error) {
        console.error("fetchProfile:", error);
        return null;
    }

    return data as BaseUser;
}
