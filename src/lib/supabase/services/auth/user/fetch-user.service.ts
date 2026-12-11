import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function fetchUser() {
    const supabase = await createSupabaseServerClient();

    const {
        data: { user },
        error,
    } = await supabase.auth.getUser();

    if (error) {
        return null;
    }

    return user;
}
