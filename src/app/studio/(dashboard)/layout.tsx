import type { ReactNode } from "react";
import StudioAdminLayout from "@/components/studio/layout/StudioAdminLayout";

export default function StudioAdminRootLayout({ children }: { children: ReactNode }) {

  //-> TODO: check role

  return (
    <StudioAdminLayout>
      {children}
    </StudioAdminLayout>
  );
}