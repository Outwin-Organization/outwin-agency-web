import 'server-only';

import { fetchUser } from '@/lib/supabase/services/auth/user/fetch-user.service';
import { fetchProfile } from '@/lib/supabase/services/auth/user/fetch-profile.service';
import {
  canAccessStudioDashboard,
  canManageStudio,
  STUDIO_WRITE_DENIED_MESSAGE,
} from '@/lib/studio-admin/permissions';

export async function authorizeStudioAccess(write = false) {
  const user = await fetchUser();
  if (!user) throw new Error('يجب تسجيل الدخول أولاً.');
  const profile = await fetchProfile(user.id);
  if (!profile || !(write ? canManageStudio(profile.role) : canAccessStudioDashboard(profile.role))) {
    throw new Error(write ? STUDIO_WRITE_DENIED_MESSAGE : 'ليست لديك صلاحية دخول الداشبورد.');
  }
  return user;
}
