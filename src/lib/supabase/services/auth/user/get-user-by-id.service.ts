import { createClient } from "@/lib/supabase/client";

export const getUserById = async (userId: string) => {
    const supabase = createClient();

    const { data, error } = await supabase
        .from("users")
        .select(`
      *,
      managers_profile (
        phone,
        is_active
      )
    `)
        .eq("id", userId)
        .single();

    if (error) {
        throw new Error(`error fetching user by ID: ${error.message}`);
    }

    if (!data) {
        throw new Error("user not found");
    }

    return {
        ...data,
        phone: data.managers_profile?.phone || "",
        is_active: data.managers_profile?.is_active ?? false,
    };
};
