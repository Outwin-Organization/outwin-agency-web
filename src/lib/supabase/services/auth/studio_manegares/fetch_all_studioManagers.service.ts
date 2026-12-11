// // src/features/management/services/fetch_all_managers.service.ts
// import { createClient } from "@/lib/supabase/client";

// export const fetchAllStudioManagers = async () => {
//     const supabase = createClient();
//     const { data, error } = await supabase
//         .from("users")
//         .select(`*, managers_profile!inner(*)`)
//         .in("role", ["studio_manager", "account_manager"]);

//     if (error) throw error;
//     return data;
// };
