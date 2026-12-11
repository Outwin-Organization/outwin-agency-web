import { createPublicBookingAction } from '@/features/booking/public/actions/create-booking.actions';
import { createBooking } from '@/lib/supabase/services/bookings.service';
import fetchAllPriceConfigs from '@/lib/supabase/services/prices/fetch-all-price-configs.service';
import type { PriceConfig } from '@/lib/schemas/price-config.schema';

jest.mock('@/lib/supabase/service', () => ({ createServiceClient: jest.fn(() => ({})) }));
jest.mock('@/lib/supabase/services/booking/get-booking-status-id.service', () => ({ __esModule: true, default: jest.fn(async () => 'status') }));
jest.mock('@/lib/supabase/services/booking/get-payment-status-id.service', () => ({ __esModule: true, default: jest.fn(async () => 'payment') }));
jest.mock('@/lib/supabase/services/booking/upload-script-to-supabase.service', () => ({ uploadScriptToSupabaseService: jest.fn() }));
jest.mock('@/lib/supabase/services/booking/get-active-bookings-for-date.service', () => ({ __esModule: true, default: jest.fn(async () => []) }));
jest.mock('@/lib/supabase/services/booking/get-blocked-slots-for-date.service', () => ({ __esModule: true, default: jest.fn(async () => []) }));
jest.mock('@/lib/supabase/services/prices/fetch-all-price-configs.service', () => ({ __esModule: true, default: jest.fn() }));
jest.mock('@/lib/supabase/services/bookings.service', () => ({
  createBooking: jest.fn(async () => 'booking-id'),
  createBookingNumber: jest.fn(async () => 'BK-20261017-001'),
  fetchDefaultBookingCreatorId: jest.fn(async () => 'manager'),
  getOrCreateBookingCustomer: jest.fn(async () => 'customer'),
}));
jest.mock('@/lib/supabase/services/booking/booking-catalog.service', () => ({
  resolveBookingCatalog: jest.fn(async () => ({
    space: { id: 'space-id', key: 'studio', label: 'مساحة باسم جديد' },
    service: { id: 'service-id', key: 'video', label: 'خدمة باسم جديد' },
    setup: { id: 'setup-id', key: 'custom', label: 'تجهيز باسم جديد' },
  })),
}));

const config: PriceConfig = {
  id: 'price-config-id', key: 'session_video_basic_hourly', name_ar: 'باقة باسم جديد',
  name_en: 'Renamed package', price_type: 'per_hour', unit_label_ar: 'ساعة',
  unit_label_en: 'hour', price: 2345, currency: 'EGP', is_active: true,
};

const input = {
  customer_type: 'client', space: 'space-id', service: 'video', setup: 'setup-id',
  session: 'reels-basic', session_price: 1, attendees: 1,
  date: '2026-10-17', timeStart: '10:00', timeEnd: '12:00', duration: 2,
  customer_name: 'Test Customer', customer_phone: '01012345678', confirmation_method: 'whatsapp',
  script_status: 'ready', needs_editing: 'no', raw_media_delivery: 'external_hard_drive',
};

describe('public booking canonical catalog and package pricing', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-10-13T08:00:00Z'));
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-role';
    jest.clearAllMocks();
    jest.mocked(fetchAllPriceConfigs).mockResolvedValue([config]);
  });
  afterEach(() => jest.useRealTimers());

  it('persists IDs, current names and server price even when the client submits a cheaper price', async () => {
    const result = await createPublicBookingAction(input);
    expect(result.success).toBe(true);
    expect(createBooking).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      space_type_id: 'space-id', service_id: 'service-id', setup_id: 'setup-id',
      service_type: 'video', session_price_config_id: 'price-config-id',
      session_price: 2345, base_price: 4690, total_amount: 4690,
      requirements_snapshot: expect.objectContaining({
        space: expect.objectContaining({ label: 'مساحة باسم جديد' }),
        service: expect.objectContaining({ label: 'خدمة باسم جديد' }),
        session: expect.objectContaining({ label: 'باقة باسم جديد', booked_unit_price: 2345 }),
      }),
    }));
    if (result.success) {
      expect(result.data.summary.lines).toEqual(expect.arrayContaining([
        expect.objectContaining({ key: 'space', value: 'مساحة باسم جديد' }),
        expect.objectContaining({ key: 'service', value: 'خدمة باسم جديد' }),
      ]));
    }
  });

  it('rejects an inactive package instead of using the static fallback or client price', async () => {
    jest.mocked(fetchAllPriceConfigs).mockResolvedValue([{ ...config, is_active: false }]);
    const result = await createPublicBookingAction(input);
    expect(result.success).toBe(false);
    expect(createBooking).not.toHaveBeenCalled();
  });

  it('rejects a package whose current price row is missing', async () => {
    jest.mocked(fetchAllPriceConfigs).mockResolvedValue([{ ...config, key: 'unrelated-addon' }]);
    const result = await createPublicBookingAction(input);
    expect(result.success).toBe(false);
    expect(createBooking).not.toHaveBeenCalled();
  });

  it('pins the current photographer rental price and retains its billable package', async () => {
    jest.mocked(fetchAllPriceConfigs).mockResolvedValue([{
      ...config, key: 'studio_space_only_hourly', name_ar: 'تأجير مساحة باسم جديد', price: 800,
    }]);
    const result = await createPublicBookingAction({
      ...input, customer_type: 'photographer', photographer_rental_type: 'space_only',
      service: '', session: '', setup: '',
    });
    expect(result.success).toBe(true);
    expect(createBooking).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      session_key: 'studio_space_only_hourly', session_price: 800,
      base_price: 1600, total_amount: 1600,
      requirements_snapshot: expect.objectContaining({
        session: expect.objectContaining({
          key: 'studio_space_only_hourly', label: 'تأجير مساحة باسم جديد', booked_unit_price: 800,
        }),
      }),
    }));
  });
});
