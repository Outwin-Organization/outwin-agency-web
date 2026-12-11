import type { ReactNode } from 'react';
import StudioAdminLayout from '@/components/studio/layout/StudioAdminLayout';

export default function LocalizedDashboardLayout({ children }: { children: ReactNode }) {
  return <StudioAdminLayout>{children}</StudioAdminLayout>;
}
