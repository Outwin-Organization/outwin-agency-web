import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import fetchCalendarData from '@/lib/supabase/services/booking/fetch-calendar-data.service';
import { searchBookingsAndInvoices } from '@/lib/supabase/services/search/search-bookings-and-invoices.service';
import { createClient } from '@/lib/supabase/client';
import { useBookingsWithoutInvoice } from '@/features/studio-admin/hooks/useBookingsWithoutInvoice';
import { useInvoices } from '@/features/studio-admin/hooks/useInvoices';
import {
  createInvoiceDraftAction,
  fetchInvoicesAction,
} from '@/features/studio-admin/actions/invoices.actions';

jest.mock('@/lib/supabase/client', () => ({ createClient: jest.fn() }));
jest.mock('@/features/studio-admin/actions/invoices.actions', () => ({
  createInvoiceDraftAction: jest.fn(),
  fetchInvoicesAction: jest.fn(),
}));
jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

const spaceId = '123e4567-e89b-42d3-a456-426614174000';
const serviceId = '123e4567-e89b-42d3-a456-426614174001';
const booking = {
  id: 'booking-1',
  booking_number: 'BK-1',
  customer_name: 'عميل',
  space_type: spaceId,
  space_type_id: spaceId,
  service_type: serviceId,
  service_id: serviceId,
  booking_date: '2026-10-20',
  time_slot_start: '10:00:00',
  time_slot_end: '12:00:00',
  status_key: 'confirmed',
  booking_statuses: { status_key: 'confirmed' },
  customers: { full_name: 'عميل' },
};

function supabaseFixture(rows = [booking]) {
  const catalogData: Record<string, unknown[]> = {
    bookings: rows,
    invoices: [],
    blocked_slots: [{
      id: 'block-1', space_type: spaceId, slot_date: '2026-10-20',
      start_time: '13:00:00', end_time: '14:00:00', reason: 'maintenance',
    }],
    space_types: [{
      id: spaceId, space_key: 'studio', space_name_ar: 'مساحة بالاسم الجديد',
      space_name_en: 'Renamed space',
    }],
    services: [{
      id: serviceId, service_key: 'photo', service_name_ar: 'خدمة بالاسم الجديد',
      service_name_en: 'Renamed service',
    }],
    setups: [],
    price_config: [],
  };
  return {
    rpc: jest.fn().mockResolvedValue({ data: rows, error: null }),
    from: jest.fn((table: string) => {
      const result = Promise.resolve({ data: catalogData[table] ?? [], error: null });
      return Object.assign(result, {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        gte: jest.fn().mockReturnThis(),
        lte: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
      });
    }),
  } as unknown as SupabaseClient;
}

function queryWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe('dashboard catalog labels', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses the current service name in calendar titles without changing availability identifiers', async () => {
    const result = await fetchCalendarData(
      { from: '2026-10-01', to: '2026-10-31' }, supabaseFixture()
    );

    expect(result.bookings[0]).toMatchObject({
      title: 'خدمة بالاسم الجديد', space_type: spaceId,
      time_slot_start: '10:00', time_slot_end: '12:00',
    });
    expect(result.blockedSlots[0].space_type).toBe(spaceId);
  });

  it('resolves a booking search result by the saved catalog ID after a rename', async () => {
    const result = await searchBookingsAndInvoices(supabaseFixture([
      { ...booking, space_type: 'اسم مساحة قديم' },
    ]), 'BK-1');

    expect(result.bookings[0]).toMatchObject({ number: 'BK-1', spaceName: 'مساحة بالاسم الجديد' });
    expect(result.invoices).toEqual([]);
  });

  it('searches invoiceable bookings using their resolved service label', async () => {
    jest.mocked(createClient).mockReturnValue(supabaseFixture([
      { ...booking, service_type: 'اسم خدمة قديم' },
    ]));
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result } = renderHook(() => useBookingsWithoutInvoice('الاسم الجديد'), {
      wrapper: queryWrapper(queryClient),
    });

    await waitFor(() => expect(result.current.results).toHaveLength(1));
    expect(result.current.results[0].label).toBe('خدمة بالاسم الجديد - 2026-10-20');
    queryClient.clear();
  });

  it('keeps hydrated booking names in the invoice cache when a draft is opened', async () => {
    jest.mocked(fetchInvoicesAction).mockResolvedValueOnce([]).mockImplementation(
      () => new Promise(() => {})
    );
    jest.mocked(createInvoiceDraftAction).mockResolvedValue({
      id: 'invoice-1', invoice_number: 'INV-1', issue_date: '2026-10-20',
      status: 'draft', total_amount: 100,
      bookings: {
        id: booking.id, booking_number: booking.booking_number,
        space_type: spaceId, service_type: serviceId,
        space_name: 'مساحة بالاسم الجديد', service_name: 'خدمة بالاسم الجديد',
      },
    });
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result } = renderHook(() => useInvoices(), { wrapper: queryWrapper(queryClient) });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await act(async () => {
      await result.current.openInvoiceAsync({
        booking_id: booking.id, base_price: 100, discount_amount: 0,
        total_amount: 100, deposit_required: 50, amount_paid: 0, balance_due: 100,
      });
    });

    expect(queryClient.getQueryData(['studio-admin', 'invoices'])).toEqual([
      expect.objectContaining({
        booking_label: 'BK-1 - مساحة بالاسم الجديد (خدمة بالاسم الجديد)',
        booking_number: 'BK-1',
      }),
    ]);
    queryClient.clear();
  });
});
