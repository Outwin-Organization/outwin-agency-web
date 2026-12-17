import { Suspense } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import InvoicePreviewPage from '@/app/(invoices)/invoices/[id]/preview/page';

let mockCanManageStudio = false;
const mockOpenInvoice = jest.fn();
const mockInvoice = {
  id: 'invoice-1', subtotal: 1000, discount_amount: 0, total_amount: 1000,
  deposit_required: 500, amount_paid: 0, balance_due: 1000,
  booking: { id: 'booking-1' },
  requirements_provenance: { requires_regeneration: true },
};

jest.mock('@/lib/download-invoice', () => ({ downloadInvoiceAsPdf: jest.fn() }));
jest.mock('@/i18n/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('@/features/auth/hooks/useCurrentProfile', () => ({
  useCurrentProfile: () => ({ canManageStudio: mockCanManageStudio }),
}));
jest.mock('@/features/studio-admin/hooks/useInvoice', () => ({
  useInvoice: () => ({ invoice: mockInvoice, isLoading: false, isError: false, refetchInvoice: jest.fn() }),
}));
jest.mock('@/features/studio-admin/hooks/useInvoices', () => ({
  useInvoices: () => ({ openInvoice: mockOpenInvoice, isOpeningInvoice: false }),
}));
jest.mock('@/features/studio-admin/components/InvoiceDraftEditor', () => ({
  InvoiceDraftEditor: () => <div>invoice editor</div>,
}));
jest.mock('@/app/(invoices)/invoices/[id]/preview/_components/InvoicePrintTemplate', () => ({
  InvoicePrintTemplate: () => <div>saved invoice</div>,
}));
jest.mock('@/app/(invoices)/invoices/[id]/preview/_components/InvoiceSidebar', () => ({
  InvoiceSidebar: () => <div>invoice sidebar</div>,
}));

describe('invoice preview role behavior', () => {
  beforeEach(() => { mockCanManageStudio = false; mockOpenInvoice.mockClear(); });

  it('shows the saved invoice to readers without editing or refreshing a stale draft', async () => {
    await act(async () => {
      render(<Suspense fallback="loading"><InvoicePreviewPage params={Promise.resolve({ id: 'invoice-1' })} /></Suspense>);
    });
    expect(await screen.findByText('saved invoice')).toBeInTheDocument();
    expect(screen.queryByText('invoice editor')).not.toBeInTheDocument();
    expect(mockOpenInvoice).not.toHaveBeenCalled();
  });

  it('allows the studio manager to edit and refresh a stale draft', async () => {
    mockCanManageStudio = true;
    await act(async () => {
      render(<Suspense fallback="loading"><InvoicePreviewPage params={Promise.resolve({ id: 'invoice-1' })} /></Suspense>);
    });
    expect(await screen.findByText('invoice editor')).toBeInTheDocument();
    await waitFor(() => expect(mockOpenInvoice).toHaveBeenCalledTimes(1));
  });
});
