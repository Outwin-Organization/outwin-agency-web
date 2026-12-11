import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { fetchUser } from '@/lib/supabase/services/auth/user/fetch-user.service';
import { fetchProfile } from '@/lib/supabase/services/auth/user/fetch-profile.service';
import { canAccessStudioDashboard } from '@/lib/studio-admin/permissions';
import { routing } from '@/i18n/routing';

export default async function InvoiceLayout({ children }: { children: ReactNode }) {
  const user = await fetchUser();
  if (!user) redirect(`/${routing.defaultLocale}/login`);
  const profile = await fetchProfile(user.id);
  if (!profile || !canAccessStudioDashboard(profile.role)) redirect(`/${routing.defaultLocale}/unauthorized`);
  return children;
}
