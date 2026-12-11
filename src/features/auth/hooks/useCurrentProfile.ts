"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { BaseUser } from "@/lib/schemas";
import { canAccessStudioDashboard, canManageStudio } from "@/lib/studio-admin/permissions";

async function fetchCurrentProfile(): Promise<BaseUser | null> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (error) throw error;

  return data as BaseUser;
}

/**
 * Client-side counterpart to `fetchProfile` (used server-side by
 * `StudioAdminLayout`'s route guard) — the single place client components
 * read the logged-in user's role from, for UI-level authorization (E-55).
 * Actual enforcement lives in RLS policies; this hook only drives what the
 * UI shows/hides.
 */
export function useCurrentProfile() {
  const query = useQuery({
    queryKey: ["auth", "current-profile"],
    queryFn: fetchCurrentProfile,
    staleTime: 5 * 60 * 1000,
  });

  const role = query.data?.role;

  return {
    profile: query.data ?? null,
    role,
    canAccessDashboard: canAccessStudioDashboard(role),
    canManageStudio: canManageStudio(role),
    isManagement: role === "management",
    isStudioManager: role === "studio_manager",
    isAccountManager: role === "account_manager",
    isLoading: query.isLoading,
  };
}
