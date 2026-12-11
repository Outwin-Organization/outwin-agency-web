import { render, screen } from '@testing-library/react';
import { BookingBottomBar } from '@/components/studio/bookings/BookingBottomBar';
import { canAccessStudioDashboard, canManageStudio, isStudioProtectedPath } from '@/lib/studio-admin/permissions';

describe('studio dashboard permissions', () => {
  it.each([
    ['studio_manager', true, true],
    ['account_manager', true, false],
    ['management', false, false],
    ['admin', false, false],
    ['', false, false],
    [null, false, false],
    [undefined, false, false],
  ])('grants the intended permissions to %s', (role, read, write) => {
    expect(canAccessStudioDashboard(role as string | null | undefined)).toBe(read);
    expect(canManageStudio(role as string | null | undefined)).toBe(write);
  });

  it.each(['', '/ar', '/en'])('protects dashboard routes with locale %s', (prefix) => {
    for (const route of ['dashboard', 'bookings', 'calendar', 'invoices', 'prices', 'customers/123', 'reports/executive', 'settings']) {
      expect(isStudioProtectedPath(`${prefix}/studio/${route}`)).toBe(true);
    }
    expect(isStudioProtectedPath(`${prefix}/invoices/123/preview`)).toBe(true);
    expect(isStudioProtectedPath(`${prefix}/studio`)).toBe(false);
    expect(isStudioProtectedPath(`${prefix}/studio/booking`)).toBe(false);
    expect(isStudioProtectedPath(`${prefix}/studio/bookings-example`)).toBe(false);
  });

  it('keeps invoice viewing available while hiding every booking mutation for readers', () => {
    render(<BookingBottomBar readOnly onStatusClick={jest.fn()} onEditClick={jest.fn()} />);
    expect(screen.getByRole('button', { name: /عرض الفاتورة/ })).toBeEnabled();
    expect(screen.queryByRole('button', { name: /تعديل الحجز/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /تغيير حالة الطلب/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /تواصل مع العميل/ })).not.toBeInTheDocument();
  });

  it('exposes booking controls to the studio manager', () => {
    render(<BookingBottomBar onStatusClick={jest.fn()} onEditClick={jest.fn()} />);
    expect(screen.getByRole('button', { name: /تعديل الحجز/ })).toBeEnabled();
    expect(screen.getByRole('button', { name: /تغيير حالة الطلب/ })).toBeEnabled();
  });
});
