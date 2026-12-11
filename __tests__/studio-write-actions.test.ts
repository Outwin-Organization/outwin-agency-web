jest.mock('server-only', () => ({}));
jest.mock('next/cache', () => ({ revalidatePath: jest.fn() }));
jest.mock('@/lib/supabase/services/auth/user/fetch-user.service', () => ({ fetchUser: jest.fn() }));
jest.mock('@/lib/supabase/services/auth/user/fetch-profile.service', () => ({ fetchProfile: jest.fn() }));
jest.mock('@/lib/supabase/server', () => ({ createSupabaseServerClient: jest.fn() }));
jest.mock('@/lib/supabase/admin', () => ({ createSupabaseAdminClient: jest.fn() }));
jest.mock('@/lib/supabase/services/studio-mutations.service', () => ({
  deleteStudioBooking: jest.fn(), blockStudioSlot: jest.fn(), unblockStudioSlot: jest.fn(),
  changeStudioBookingStatus: jest.fn(), recordStudioMessage: jest.fn(),
}));
jest.mock('@/lib/supabase/services/studio-payment.service', () => ({ recordStudioPayment: jest.fn() }));
jest.mock('@/lib/supabase/services/invoice-mutations.service', () => ({
  editStudioInvoice: jest.fn(), saveStudioInvoiceDraft: jest.fn(), issueStudioInvoice: jest.fn(), reissueStudioInvoice: jest.fn(),
}));
jest.mock('@/lib/supabase/services/invoices.service', () => ({
  createInvoiceDraft: jest.fn(), fetchInvoiceById: jest.fn(), fetchInvoices: jest.fn(),
  updateInvoiceStatus: jest.fn(), upsertInvoiceItems: jest.fn(),
}));

import { fetchUser } from '@/lib/supabase/services/auth/user/fetch-user.service';
import { fetchProfile } from '@/lib/supabase/services/auth/user/fetch-profile.service';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { authorizeStudioAccess } from '@/lib/studio-admin/authorize';
import * as actions from '@/features/studio-admin/actions/studio-mutations.actions';
import * as invoiceActions from '@/features/studio-admin/actions/invoices.actions';
import { updatePriceConfigAction } from '@/features/studio-admin/actions/price_config/update-price-config.action';
import { deletePriceConfigAction } from '@/features/studio-admin/actions/price_config/delete-price-config.action';
import { syncRequiredPriceConfigsAction } from '@/features/studio-admin/actions/price_config/sync-required-price-configs.action';
import { deleteStudioBooking } from '@/lib/supabase/services/studio-mutations.service';
import { fetchInvoices } from '@/lib/supabase/services/invoices.service';
import { createBooking } from '@/features/studio-admin/actions/booking/create-booking.action';
import { updateBookingAction } from '@/features/studio-admin/actions/booking/update-booking.action';

const id = '11111111-1111-4111-8111-111111111111';
const writes: Array<[string, () => Promise<unknown>]> = [
  ['delete booking', () => actions.deleteStudioBookingAction(id)],
  ['block slot', () => actions.blockStudioSlotAction({})],
  ['unblock slot', () => actions.unblockStudioSlotAction(id)],
  ['booking status', () => actions.changeStudioBookingStatusAction({})],
  ['record payment', () => actions.recordStudioPaymentAction({})],
  ['log message', () => actions.recordStudioMessageAction({})],
  ['create invoice', () => invoiceActions.createInvoiceDraftAction({})],
  ['invoice status', () => invoiceActions.updateInvoiceStatusAction(id, 'sent')],
  ['invoice items', () => invoiceActions.upsertInvoiceItemsAction(id, [])],
  ['edit invoice', () => invoiceActions.editStudioInvoiceAction({})],
  ['save invoice draft', () => invoiceActions.saveStudioInvoiceDraftAction(id, {})],
  ['issue invoice', () => invoiceActions.issueStudioInvoiceAction(id)],
  ['reissue invoice', () => invoiceActions.reissueStudioInvoiceAction(id, 'reason')],
  ['update price', () => updatePriceConfigAction({ id, price: 100 })],
  ['delete price', () => deletePriceConfigAction(id)],
  ['sync prices', () => syncRequiredPriceConfigsAction()],
];

describe('studio server authorization', () => {
  const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const originalKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  beforeAll(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-key';
  });
  afterAll(() => {
    if (originalUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
    if (originalKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = originalKey;
  });
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(fetchUser).mockResolvedValue({ id } as Awaited<ReturnType<typeof fetchUser>>);
  });

  describe.each(['account_manager', 'management', 'unexpected'])('role %s', (role) => {
    beforeEach(() => jest.mocked(fetchProfile).mockResolvedValue({ role } as Awaited<ReturnType<typeof fetchProfile>>));
    it.each(writes)('rejects %s before creating any database client', async (_, write) => {
      await expect(write()).rejects.toThrow();
      expect(createSupabaseServerClient).not.toHaveBeenCalled();
      expect(createSupabaseAdminClient).not.toHaveBeenCalled();
    });

    it('rejects staff booking creation with valid input', async () => {
      const result = await createBooking({
        space: 'podcast', service: 'podcast', setup: 'podcast', attendees: 2,
        date: '2030-01-07', timeStart: '10:00', timeEnd: '11:00', duration: 1,
        customer_name: 'Test Customer', customer_phone: '01012345678',
        confirmation_method: 'whatsapp', script_status: 'no-script',
        needs_editing: 'no', raw_media_delivery: 'cloud_download_link',
      });
      expect(result.success).toBe(false);
      expect(fetchProfile).toHaveBeenCalledWith(id);
      expect(createSupabaseServerClient).not.toHaveBeenCalled();
    });

    it('rejects booking edits before querying saved data', async () => {
      const log = jest.spyOn(console, 'error').mockImplementation(() => {});
      try {
        expect((await updateBookingAction({ id, updates: { customer_name: 'Changed' } })).success).toBe(false);
        expect(createSupabaseServerClient).not.toHaveBeenCalled();
      } finally {
        log.mockRestore();
      }
    });
  });

  it('rejects unauthenticated users', async () => {
    jest.mocked(fetchUser).mockResolvedValue(null);
    await expect(authorizeStudioAccess()).rejects.toThrow('يجب تسجيل الدخول');
    expect(fetchProfile).not.toHaveBeenCalled();
  });

  it('allows the account manager to read invoices', async () => {
    jest.mocked(fetchProfile).mockResolvedValue({ role: 'account_manager' } as Awaited<ReturnType<typeof fetchProfile>>);
    jest.mocked(fetchInvoices).mockResolvedValue([]);
    await expect(invoiceActions.fetchInvoicesAction()).resolves.toEqual([]);
  });

  it('rejects management invoice reads', async () => {
    jest.mocked(fetchProfile).mockResolvedValue({ role: 'management' } as Awaited<ReturnType<typeof fetchProfile>>);
    await expect(invoiceActions.fetchInvoicesAction()).rejects.toThrow();
    expect(fetchInvoices).not.toHaveBeenCalled();
  });

  it('allows the studio manager to delete a booking through the service', async () => {
    jest.mocked(fetchProfile).mockResolvedValue({ role: 'studio_manager' } as Awaited<ReturnType<typeof fetchProfile>>);
    await actions.deleteStudioBookingAction(id);
    expect(deleteStudioBooking).toHaveBeenCalledWith(undefined, id);
  });
});
