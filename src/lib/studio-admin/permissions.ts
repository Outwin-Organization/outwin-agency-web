export const STUDIO_DASHBOARD_ROLES = ['studio_manager', 'account_manager'] as const;

export function canAccessStudioDashboard(role: string | null | undefined): boolean {
  return role === 'studio_manager' || role === 'account_manager';
}

export function canManageStudio(role: string | null | undefined): boolean {
  return role === 'studio_manager';
}

export const STUDIO_WRITE_DENIED_MESSAGE = 'هذا الإجراء مخصص لمدير الاستوديو فقط.';

export function isStudioProtectedPath(pathname: string): boolean {
  const path = pathname.replace(/^\/(?:ar|en)(?=\/|$)/, '');
  return /^\/(?:dashboard|invoices)(?:\/|$)/.test(path)
    || /^\/(?:bookings|calendar|prices|customers|reports|settings)(?:\/|$)/.test(path)
    || /^\/studio\/(?:dashboard|bookings|calendar|invoices|prices|customers|reports|settings)(?:\/|$)/.test(path);
}
